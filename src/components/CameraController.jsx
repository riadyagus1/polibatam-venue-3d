import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { getState, camInfo, useStore } from '../store'
import { OVERVIEW_CAM } from '../data/venue'

const damp = THREE.MathUtils.damp
const _q = new THREE.Quaternion()
const _e = new THREE.Euler(0, 0, 0, 'YXZ')
const _d = new THREE.Vector3()
const INIT_TARGET = OVERVIEW_CAM.target

export default function CameraController() {
  const { camera, gl } = useThree()
  const controls = useRef()
  const mode = useStore((st) => st.mode)
  const s = useRef({
    yaw: 0, pitch: 0, lastPovKey: -1, lastGoalKey: 0, flying: false, prevMode: 'overview',
    goalPos: new THREE.Vector3(), goalTarget: new THREE.Vector3(), fov: 45, dragging: false,
  })

  // Look-around (drag) + zoom via scroll saat mode POV
  useEffect(() => {
    const el = gl.domElement
    el.style.touchAction = 'none'
    let lx = 0, ly = 0
    const down = (e) => { if (getState().mode !== 'pov') return; s.current.dragging = true; lx = e.clientX; ly = e.clientY; el.setPointerCapture?.(e.pointerId) }
    const move = (e) => {
      const st = s.current
      if (!st.dragging || getState().mode !== 'pov') return
      const k = 0.0042 * (camera.fov / 70)
      st.yaw += (e.clientX - lx) * k
      st.pitch = THREE.MathUtils.clamp(st.pitch + (e.clientY - ly) * k, -1.5, 1.5)
      lx = e.clientX; ly = e.clientY
    }
    const up = (e) => { s.current.dragging = false; el.releasePointerCapture?.(e.pointerId) }
    const wheel = (e) => {
      if (getState().mode !== 'pov') return
      e.preventDefault()
      s.current.fov = THREE.MathUtils.clamp(s.current.fov + e.deltaY * 0.03, 28, 95)
    }
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    el.addEventListener('wheel', wheel, { passive: false })
    return () => {
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      el.removeEventListener('wheel', wheel)
    }
  }, [gl, camera])

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    const st = s.current
    const state = getState()
    const ctrl = controls.current

    if (state.mode === 'pov' && state.pov) {
      const pov = state.pov
      if (st.prevMode !== 'pov') { st.prevMode = 'pov'; st.fov = 70; if (ctrl) ctrl.enabled = false }
      if (pov.key !== st.lastPovKey) {
        st.lastPovKey = pov.key
        if (!pov.keepView) { st.yaw = pov.yaw; st.pitch = pov.pitch ?? 0 }
      }
      camera.position.x = damp(camera.position.x, pov.pos[0], 3.2, dt)
      camera.position.y = damp(camera.position.y, pov.pos[1], 3.2, dt)
      camera.position.z = damp(camera.position.z, pov.pos[2], 3.2, dt)
      _e.set(st.pitch, st.yaw, 0)
      _q.setFromEuler(_e)
      camera.quaternion.slerp(_q, 1 - Math.exp(-7 * dt))
    } else {
      if (st.prevMode === 'pov') {
        st.prevMode = state.mode
        st.fov = 45
        camera.getWorldDirection(_d)
        if (ctrl) { ctrl.target.copy(camera.position).addScaledVector(_d, 6); ctrl.enabled = true }
      }
      st.prevMode = state.mode
      const goal = state.camGoal
      if (goal.key !== st.lastGoalKey) {
        st.lastGoalKey = goal.key
        st.goalPos.set(...goal.pos)
        st.goalTarget.set(...goal.target)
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
        if (camera.position.distanceTo(st.goalPos) < 0.06 && ctrl.target.distanceTo(st.goalTarget) < 0.06) st.flying = false
        ctrl.update()
      }
    }

    // FOV mulus
    if (Math.abs(camera.fov - st.fov) > 0.01) {
      camera.fov = damp(camera.fov, st.fov, 5, dt)
      camera.updateProjectionMatrix()
    }

    // Info untuk mini-map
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
      enabled={mode !== 'pov'}
      enableDamping
      dampingFactor={0.08}
      maxPolarAngle={Math.PI / 2.05}
      minDistance={2}
      maxDistance={110}
      target={INIT_TARGET}
    />
  )
}
