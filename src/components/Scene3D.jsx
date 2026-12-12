import { Suspense, useRef, useEffect } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import ConventionHall from './ConventionHall'
import SurroundingRooms from './SurroundingRooms'
import CameraController from './CameraController'
import { ZoneLayer, Pins, HoverTooltip, InfoLabels } from './ZoneLayer'
import { getState } from '../store'
import { OVERVIEW_CAM } from '../data/venue'
import { getVenueMeta, installCreditGuard } from '../utils/integrity'

const _meta = getVenueMeta()

function Lighting() {
  const amb = useRef()
  const hemi = useRef()
  const dir = useRef()
  useFrame((_, dt) => {
    const pov = getState().mode === 'pov'
    const k = Math.min(dt, 0.05) * 3
    amb.current.intensity = THREE.MathUtils.lerp(amb.current.intensity, pov ? 1.25 : 0.55, k)
    hemi.current.intensity = THREE.MathUtils.lerp(hemi.current.intensity, pov ? 1.1 : 0.85, k)
    dir.current.intensity = THREE.MathUtils.lerp(dir.current.intensity, pov ? 0.4 : 1.3, k)
  })
  return (
    <>
      <ambientLight ref={amb} intensity={0.55} color="#cfe9ff" />
      <hemisphereLight ref={hemi} args={['#9fd8ff', '#1a2433', 0.85]} />
      <directionalLight ref={dir} position={[25, 45, 35]} intensity={1.3} color="#e6f4ff" />
      {/* Ambient glow tosca di plafon hall */}
      <pointLight position={[-13, 5.5, 0]} intensity={55} distance={26} color="#5ff0e2" />
      <pointLight position={[0, 5.5, 0]} intensity={55} distance={26} color="#5ff0e2" />
      <pointLight position={[13, 5.5, 0]} intensity={55} distance={26} color="#5ff0e2" />
      <pointLight position={[-6, 3.8, 14]} intensity={40} distance={40} color="#ffe2b0" />
      <pointLight position={[-29, 3.2, 4.5]} intensity={28} distance={18} color="#ffd9a0" />
      <pointLight position={[-23.5, 3.2, 2]} intensity={20} distance={10} color="#fff1d6" />
      <pointLight position={[-23.5, 3.2, -3]} intensity={14} distance={9} color="#fff1d6" />
      <pointLight position={[23, 3.4, 0]} intensity={14} distance={14} color="#fff1d6" />
    </>
  )
}

function Backdrop() {
  return (
    <group>
      <mesh position={[-6, -0.45, 2]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[90, 64]} />
        <meshStandardMaterial color="#070d19" roughness={1} />
      </mesh>
      <gridHelper args={[180, 90, '#12304a', '#0c1c2e']} position={[-6, -0.44, 2]} />
    </group>
  )
}

export default function Scene3D() {
  useEffect(() => {
    installCreditGuard()
  }, [])

  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: OVERVIEW_CAM.pos, fov: 45, near: 0.1, far: 400 }}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, powerPreference: 'high-performance' }}
      onCreated={({ camera }) => { camera.lookAt(...OVERVIEW_CAM.target); camera.updateMatrixWorld(true) }}
    >
      <color attach="background" args={['#050b16']} />
      <fog attach="fog" args={['#050b16', 110, 260]} />
      <Lighting />
      <Backdrop />
      <group scale={_meta.scale}>
        <Suspense fallback={null}>
          <ConventionHall />
          <SurroundingRooms />
          <ZoneLayer />
        </Suspense>
        <Pins />
        <HoverTooltip />
        <InfoLabels />
      </group>
      <CameraController />
    </Canvas>
  )
}
