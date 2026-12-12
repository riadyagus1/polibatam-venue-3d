import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { getState, camInfo, useStore } from '../store'
import { OVERVIEW_CAM } from '../data/venue'

const damp = THREE.MathUtils.damp
const _q = new THREE.Quaternion()
const _e = new THREE.Euler(0, 0, 0, 'YXZ')
const _fwd = new THREE.Vector3()
const _tmp = new THREE.Vector3()
const INIT_TARGET = new THREE.Vector3(...OVERVIEW_CAM.target)

export default function CameraController() {
  const { camera } = useThree()
  const controls = useRef()

  const isTransitioning = useRef(false)
  const targetPos    = useRef(new THREE.Vector3(...OVERVIEW_CAM.pos))
  const targetLookAt = useRef(new THREE.Vector3(...OVERVIEW_CAM.target))

  const st = useRef({
    lastPovKey: -1,
    prevMode: 'overview',
    fov: 45,
    lastYaw: 0, lastPitch: 0,
  })

  // Set isTransitioning whenever the camera goal changes (zone fly / overview reset)
  const camGoalKey = useStore((s) => s.camGoal.key)
  useEffect(() => {
    const goal = getState().camGoal
    targetPos.current.set(...goal.pos)
    targetLookAt.current.set(...goal.target)
    isTransitioning.current = true
  }, [camGoalKey])

  // Set isTransitioning when POV key changes (new seat or zone POV entered)
  const povKey = useStore((s) => s.pov?.key ?? -1)
  useEffect(() => {
    isTransitioning.current = true
  }, [povKey])

  useFrame((_, rawDt) => {
    const dt   = Math.min(rawDt, 0.05)
    const s    = st.current
    const state = getState()
    const ctrl  = controls.current

    // ══ POV MODE ════════════════════════════════════════════════════════
    if (state.mode === 'pov' && state.pov) {
      const pov = state.pov

      // First frame entering POV — configure OrbitControls for look-around
      if (s.prevMode !== 'pov') {
        s.prevMode = 'pov'
        s.fov = 70
        if (ctrl) {
          ctrl.enableZoom    = false
          ctrl.enablePan     = false
          ctrl.enableRotate  = true
          ctrl.maxPolarAngle = Math.PI
          ctrl.rotateSpeed   = -0.4
          ctrl.minDistance   = 0.01
          ctrl.maxDistance   = 0.3
        }
      }

      // New seat / zone — snap camera and place look target ≥ 0.15 m in front
      if (pov.key !== s.lastPovKey) {
        s.lastPovKey = pov.key

        const yaw   = pov.keepView ? s.lastYaw  : (pov.yaw   ?? 0)
        const pitch = pov.keepView ? s.lastPitch : (pov.pitch ?? 0)
        s.lastYaw   = yaw
        s.lastPitch = pitch

        camera.position.set(...pov.pos)

        // Build look direction from seat yaw/pitch
        _e.set(pitch, yaw, 0)
        _q.setFromEuler(_e)
        _fwd.set(0, 0, -1).applyQuaternion(_q)

        // Target must be ≥ 0.15 m from camera so OrbitControls can rotate freely
        const LOOK_DIST = 0.15
        if (ctrl) {
          ctrl.target.set(
            pov.pos[0] + _fwd.x * LOOK_DIST,
            pov.pos[1] + _fwd.y * LOOK_DIST,
            pov.pos[2] + _fwd.z * LOOK_DIST,
          )
          // Drain stale sphericalDelta without decaying it
          ctrl.enableDamping = false
          ctrl.update()
          ctrl.enableDamping = true
        }
      }

      // OrbitControls drives all look-around in POV; never call camera.lookAt() here
      if (ctrl) ctrl.update()

    // ══ OVERVIEW / ZONE MODE ════════════════════════════════════════════
    } else {
      // Restore settings on first frame after leaving POV
      if (s.prevMode === 'pov') {
        s.prevMode = state.mode
        s.fov      = 45
        camera.up.set(0, 1, 0)
        if (ctrl) {
          // Move ctrl.target to the destination FIRST so camera→target >> minDistance,
          // preventing OrbitControls from snapping the camera when minDistance is enforced
          ctrl.target.copy(targetLookAt.current)
          ctrl.enableZoom    = true
          ctrl.enablePan     = true
          ctrl.enableRotate  = true
          ctrl.maxPolarAngle = Math.PI / 2.05
          ctrl.rotateSpeed   = 1
          ctrl.minDistance   = 2
          ctrl.maxDistance   = 85
          // Drain stale sphericalDelta
          ctrl.enableDamping = false
          ctrl.update()
          ctrl.enableDamping = true
          isTransitioning.current = true
        }
      }
      s.prevMode = state.mode

      // ── Lerp toward target — ONLY while isTransitioning is true ───────
      if (isTransitioning.current && ctrl) {
        const lam = 2.8
        camera.position.x = damp(camera.position.x, targetPos.current.x, lam, dt)
        camera.position.y = damp(camera.position.y, targetPos.current.y, lam, dt)
        camera.position.z = damp(camera.position.z, targetPos.current.z, lam, dt)
        ctrl.target.x = damp(ctrl.target.x, targetLookAt.current.x, lam, dt)
        ctrl.target.y = damp(ctrl.target.y, targetLookAt.current.y, lam, dt)
        ctrl.target.z = damp(ctrl.target.z, targetLookAt.current.z, lam, dt)

        _tmp.copy(targetPos.current)
        if (
          camera.position.distanceTo(_tmp) < 0.08 &&
          ctrl.target.distanceTo(targetLookAt.current) < 0.08
        ) {
          // Camera has arrived — snap exactly and stop lerp so user can rotate freely
          camera.position.copy(targetPos.current)
          ctrl.target.copy(targetLookAt.current)
          isTransitioning.current = false
          ctrl.update()
        } else {
          ctrl.update()
        }
      } else if (ctrl) {
        // Not transitioning — OrbitControls handles user rotation with no interference
        ctrl.update()
      }
    }

    // ── Smooth FOV ───────────────────────────────────────────────────────
    if (Math.abs(camera.fov - s.fov) > 0.01) {
      camera.fov = damp(camera.fov, s.fov, 5, dt)
      camera.updateProjectionMatrix()
    }

    // ── Mini-map data (written without triggering re-renders) ────────────
    camera.getWorldDirection(_fwd)
    camInfo.x = camera.position.x; camInfo.z = camera.position.z
    const hl = Math.hypot(_fwd.x, _fwd.z) || 1
    camInfo.dx = _fwd.x / hl; camInfo.dz = _fwd.z / hl
    camInfo.mode = state.mode
    camInfo.tx = ctrl ? ctrl.target.x : 0
    camInfo.tz = ctrl ? ctrl.target.z : 0
  })

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enabled={true}
      enableRotate={true}
      enableDamping
      dampingFactor={0.08}
      maxPolarAngle={Math.PI / 2.05}
      minDistance={2}
      maxDistance={85}
      target={INIT_TARGET}
    />
  )
}
