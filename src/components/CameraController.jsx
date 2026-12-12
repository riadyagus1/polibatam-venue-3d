import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { getState, camInfo } from '../store'
import { OVERVIEW_CAM } from '../data/venue'

const damp = THREE.MathUtils.damp
const _q = new THREE.Quaternion()
const _e = new THREE.Euler(0, 0, 0, 'YXZ')
const _d = new THREE.Vector3()
const _v = new THREE.Vector3()
const INIT_TARGET = OVERVIEW_CAM.target

export default function CameraController() {
  const { camera } = useThree()
  const controls = useRef()
  const s = useRef({
    lastPovKey: -1, lastGoalKey: -1,
    flying: false, povExiting: false,
    prevMode: 'overview',
    goalPos: new THREE.Vector3(), goalTarget: new THREE.Vector3(),
    fov: 45,
    lastYaw: 0, lastPitch: 0,
  })

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    const st = s.current
    const state = getState()
    const ctrl = controls.current

    if (state.mode === 'pov' && state.pov) {
      const pov = state.pov

      // Entering POV mode
      if (st.prevMode !== 'pov') {
        st.prevMode = 'pov'
        st.fov = 70
        if (ctrl) {
          ctrl.enableZoom = false
          ctrl.enablePan = false
          ctrl.maxPolarAngle = Math.PI
          ctrl.rotateSpeed = -0.4
          ctrl.minDistance = 0.01
          ctrl.maxDistance = 0.15
        }
      }

      // New seat/zone selected — snap camera and set initial look target
      if (pov.key !== st.lastPovKey) {
        st.lastPovKey = pov.key
        const yaw = pov.keepView ? st.lastYaw : (pov.yaw ?? 0)
        const pitch = pov.keepView ? st.lastPitch : (pov.pitch ?? 0)
        st.lastYaw = yaw
        st.lastPitch = pitch
        camera.position.set(...pov.pos)
        _e.set(pitch, yaw, 0)
        _q.setFromEuler(_e)
        _d.set(0, 0, -1).applyQuaternion(_q)
        if (ctrl) {
          ctrl.target.set(
            pov.pos[0] + _d.x * 0.1,
            pov.pos[1] + _d.y * 0.1,
            pov.pos[2] + _d.z * 0.1,
          )
          // Drain stale delta after snap so OrbitControls is clean
          ctrl.enableDamping = false
          ctrl.update()
          ctrl.enableDamping = true
        }
      }

      // OrbitControls handles all look-around rotation in POV
      if (ctrl) ctrl.update()

    } else {
      // Exiting POV
      let justExitedPov = false
      if (st.prevMode === 'pov') {
        st.prevMode = state.mode
        st.fov = 45
        camera.up.set(0, 1, 0)
        if (ctrl) {
          ctrl.enableZoom = true
          ctrl.enablePan = true
          ctrl.maxPolarAngle = Math.PI / 2.05
          ctrl.rotateSpeed = 1
          ctrl.maxDistance = 110
          // Drain stale delta while minDistance is still 0.01 — prevents snap
          ctrl.enableDamping = false
          ctrl.update()
          ctrl.enableDamping = true
          // minDistance stays at 0.01 until fly-out landing (see below)
        }
        st.povExiting = true
        justExitedPov = true
      }
      st.prevMode = state.mode

      const goal = state.camGoal
      if (goal.key !== st.lastGoalKey || justExitedPov) {
        st.lastGoalKey = goal.key
        st.goalPos.set(...goal.pos)
        st.goalTarget.set(...goal.target)
        if (ctrl) ctrl.target.copy(st.goalTarget)
        st.flying = true
      }

      if (st.flying && ctrl) {
        const lam = 2.8
        camera.position.x = damp(camera.position.x, st.goalPos.x, lam, dt)
        camera.position.y = damp(camera.position.y, st.goalPos.y, lam, dt)
        camera.position.z = damp(camera.position.z, st.goalPos.z, lam, dt)
        ctrl.target.x = damp(ctrl.target.x, st.goalTarget.x, lam, dt)
        ctrl.target.y = damp(ctrl.target.y, st.goalTarget.y, lam, dt)
        ctrl.target.z = damp(ctrl.target.z, st.goalTarget.z, lam, dt)
        _v.set(st.goalPos.x, st.goalPos.y, st.goalPos.z)
        if (camera.position.distanceTo(_v) < 0.06 && ctrl.target.distanceTo(st.goalTarget) < 0.06) {
          st.flying = false
          st.povExiting = false
          if (ctrl.minDistance < 2) ctrl.minDistance = 2  // restore after landing
        }
        ctrl.update()
      } else if (ctrl) {
        ctrl.update()  // keep OrbitControls active for user rotation
      }
    }

    // Smooth FOV transition
    if (Math.abs(camera.fov - st.fov) > 0.01) {
      camera.fov = damp(camera.fov, st.fov, 5, dt)
      camera.updateProjectionMatrix()
    }

    // Mini-map data
    camera.getWorldDirection(_d)
    camInfo.x = camera.position.x; camInfo.z = camera.position.z
    const hl = Math.hypot(_d.x, _d.z) || 1
    camInfo.dx = _d.x / hl; camInfo.dz = _d.z / hl
    camInfo.mode = state.mode
    camInfo.tx = ctrl ? ctrl.target.x : 0; camInfo.tz = ctrl ? ctrl.target.z : 0
  })

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enabled
      enableDamping
      dampingFactor={0.08}
      enableRotate
      maxPolarAngle={Math.PI / 2.05}
      minDistance={2}
      maxDistance={110}
      target={INIT_TARGET}
    />
  )
}
