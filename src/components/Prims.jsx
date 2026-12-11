import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { MathUtils } from 'three'
import { getState } from '../store'

export function Box({
  pos = [0, 0, 0], size = [1, 1, 1], rot, color = '#ffffff', rough = 0.85, metal = 0,
  emissive, emissiveIntensity = 1, map, opacity = 1, children, ...rest
}) {
  return (
    <mesh position={pos} rotation={rot} {...rest}>
      <boxGeometry args={size} />
      <meshStandardMaterial
        color={color} roughness={rough} metalness={metal} map={map}
        emissive={emissive} emissiveIntensity={emissiveIntensity}
        transparent={opacity < 1} opacity={opacity}
      />
      {children}
    </mesh>
  )
}

// Kotak dari koordinat batas (x0..x1, y0..y1, z0..z1)
export function Slab({ x0, x1, z0, z1, y0 = 0, y1 = 1, ...rest }) {
  return <Box pos={[(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]} size={[x1 - x0, y1 - y0, z1 - z0]} {...rest} />
}

// Bidang datar menghadap +z (putar dengan rotY)
export function Panel({ pos = [0, 0, 0], size = [1, 1], rotY = 0, rot, map, color = '#ffffff', emissive, emissiveIntensity = 1, transparent, opacity = 1, rough = 0.9, metal = 0, toneMapped = true, side, ...rest }) {
  return (
    <mesh position={pos} rotation={rot || [0, rotY, 0]} {...rest}>
      <planeGeometry args={size} />
      <meshStandardMaterial
        color={color} map={map} roughness={rough} metalness={metal}
        emissive={emissive} emissiveMap={emissive ? map : undefined} emissiveIntensity={emissiveIntensity}
        transparent={transparent || opacity < 1} opacity={opacity} toneMapped={toneMapped} side={side}
      />
    </mesh>
  )
}

export function Cyl({ pos = [0, 0, 0], r = 0.5, rTop, h = 1, color = '#fff', seg = 24, rot, rough = 0.8, metal = 0, emissive, emissiveIntensity = 1, scale, opacity = 1 }) {
  return (
    <mesh position={pos} rotation={rot} scale={scale}>
      <cylinderGeometry args={[rTop ?? r, r, h, seg]} />
      <meshStandardMaterial color={color} roughness={rough} metalness={metal} emissive={emissive} emissiveIntensity={emissiveIntensity} transparent={opacity < 1} opacity={opacity} />
    </mesh>
  )
}

export function Sphere({ pos = [0, 0, 0], r = 0.5, color = '#fff', scale, rough = 0.8, flat = false, emissive, emissiveIntensity = 1 }) {
  return (
    <mesh position={pos} scale={scale}>
      <icosahedronGeometry args={[r, 1]} />
      <meshStandardMaterial color={color} roughness={rough} flatShading={flat} emissive={emissive} emissiveIntensity={emissiveIntensity} />
    </mesh>
  )
}

export const FLOOR_Y = 0

// Dinding "cutaway": tinggi dinding mengecil pada mode denah/zoom, penuh pada mode POV.
export function Cutaway({ children, low = 0.42 }) {
  const ref = useRef()
  useFrame((_, dt) => {
    if (!ref.current) return
    const target = getState().mode === 'pov' ? 1 : low
    ref.current.scale.y = MathUtils.damp(ref.current.scale.y, target, 5, Math.min(dt, 0.05))
  })
  return <group ref={ref} scale={[1, low, 1]}>{children}</group>
}

// Plafon & elemen atas: hanya tampak saat POV
export function PovOnly({ children }) {
  const ref = useRef()
  useFrame(() => {
    if (ref.current) ref.current.visible = getState().mode === 'pov'
  })
  return <group ref={ref} visible={false}>{children}</group>
}
