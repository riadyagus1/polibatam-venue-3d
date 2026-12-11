import { Box, Cyl, Sphere, Panel } from './Prims'
import { tvTexture } from '../utils/textures'
import { COLORS } from '../data/venue'

// rotY: 0 = menghadap -z. arah hadap (-sinθ, -cosθ)
export const facing = (dx, dz) => Math.atan2(-dx, -dz)

export function Pouf({ pos, color = COLORS.tosca, r = 0.36, h = 0.4, sx = 1, sz = 1 }) {
  return (
    <group position={pos}>
      <Cyl pos={[0, h / 2, 0]} r={r} rTop={r * 0.93} h={h} color={color} seg={28} scale={[sx, 1, sz]} rough={0.95} />
      <Cyl pos={[0, h + 0.005, 0]} r={r * 0.93} rTop={r * 0.9} h={0.03} color={color} seg={28} scale={[sx, 1, sz]} rough={0.95} />
    </group>
  )
}

export function Plant({ pos, s = 1, pot = '#f1efe9' }) {
  return (
    <group position={pos} scale={s}>
      <Cyl pos={[0, 0.3, 0]} r={0.28} rTop={0.34} h={0.6} color={pot} rough={0.9} />
      <Cyl pos={[0, 0.9, 0]} r={0.03} h={1.2} color="#5b4630" seg={6} />
      <Sphere pos={[0, 1.6, 0]} r={0.55} color="#2f7a3a" scale={[1, 1.1, 1]} flat />
      <Sphere pos={[0.3, 1.2, 0.1]} r={0.36} color="#3b8d45" flat />
      <Sphere pos={[-0.3, 1.9, -0.1]} r={0.34} color="#2a6b34" flat />
    </group>
  )
}

export function RoundTable({ pos, r = 0.45, h = 0.72, top = '#efe6d2' }) {
  return (
    <group position={pos}>
      <Cyl pos={[0, h, 0]} r={r} h={0.04} color={top} />
      <Cyl pos={[0, h / 2, 0]} r={0.035} h={h} color="#d9dde2" metal={0.6} seg={8} />
      <Cyl pos={[0, 0.015, 0]} r={r * 0.55} h={0.03} color="#d9dde2" metal={0.6} />
    </group>
  )
}

export function MeetingChair({ x, z, face = 0 }) {
  return (
    <group position={[x, 0, z]} rotation={[0, face, 0]}>
      <Box pos={[0, 0.23, 0]} size={[0.44, 0.46, 0.44]} color="#f8fafc" />
      <Box pos={[0, 0.72, 0.2]} size={[0.44, 0.52, 0.07]} color="#f8fafc" />
      <Box pos={[0, 0.62, 0.2]} size={[0.47, 0.11, 0.13]} color={COLORS.tosca} />
    </group>
  )
}

export function TV({ pos, rotY = 0, w = 1.5, stand = true }) {
  const h = w * 0.56
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <Box pos={[0, stand ? 1.25 : 0, 0]} size={[w + 0.06, h + 0.06, 0.06]} color="#0a0a0a" rough={0.3} />
      <Panel pos={[0, stand ? 1.25 : 0, 0.032]} size={[w, h]} map={tvTexture()} emissive="#ffffff" emissiveIntensity={0.9} toneMapped={false} />
      {stand && (
        <>
          <Box pos={[-0.3, 0.6, -0.05]} size={[0.05, 1.2, 0.05]} color="#222" />
          <Box pos={[0.3, 0.6, -0.05]} size={[0.05, 1.2, 0.05]} color="#222" />
          <Box pos={[0, 0.04, -0.05]} size={[0.9, 0.05, 0.5]} color="#222" />
        </>
      )}
    </group>
  )
}

export function Armchair({ pos, rotY = 0, color = COLORS.mustard }) {
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <Box pos={[0, 0.3, 0]} size={[0.8, 0.28, 0.8]} color={color} />
      <Box pos={[0, 0.65, 0.34]} size={[0.8, 0.55, 0.16]} color={color} />
      <Box pos={[-0.36, 0.5, 0]} size={[0.12, 0.3, 0.8]} color={color} />
      <Box pos={[0.36, 0.5, 0]} size={[0.12, 0.3, 0.8]} color={color} />
      {[[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]].map(([x, z], i) => (
        <Box key={i} pos={[x, 0.08, z]} size={[0.05, 0.16, 0.05]} color="#3a2a20" />
      ))}
    </group>
  )
}

export function Sofa3({ pos, rotY = 0, color = COLORS.tosca }) {
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <Box pos={[0, 0.3, 0]} size={[2.2, 0.3, 0.9]} color={color} />
      <Box pos={[0, 0.65, 0.38]} size={[2.2, 0.6, 0.18]} color={color} />
      <Box pos={[-1.05, 0.5, 0]} size={[0.14, 0.35, 0.9]} color={color} />
      <Box pos={[1.05, 0.5, 0]} size={[0.14, 0.35, 0.9]} color={color} />
      {[-0.65, 0, 0.65].map((x) => (
        <Box key={x} pos={[x, 0.5, 0.0]} size={[0.62, 0.12, 0.7]} color="#37c3bd" />
      ))}
      {[[-1, -0.35], [1, -0.35], [-1, 0.35], [1, 0.35]].map(([x, z], i) => (
        <Box key={i} pos={[x, 0.08, z]} size={[0.06, 0.16, 0.06]} color="#2b1b12" />
      ))}
    </group>
  )
}

export function CoffeeTable({ pos, w = 1.0, d = 0.55 }) {
  return (
    <group position={pos}>
      <Box pos={[0, 0.38, 0]} size={[w, 0.04, d]} color="#2a2a2e" rough={0.3} />
      <Box pos={[0, 0.405, 0]} size={[w - 0.1, 0.02, d - 0.1]} color="#a46a38" />
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], i) => (
        <Box key={i} pos={[sx * (w / 2 - 0.03), 0.19, sz * (d / 2 - 0.03)]} size={[0.035, 0.38, 0.035]} color="#161618" />
      ))}
    </group>
  )
}

export function ErgoChair({ pos, face = 0 }) {
  return (
    <group position={pos} rotation={[0, face, 0]}>
      <Box pos={[0, 0.45, 0]} size={[0.46, 0.07, 0.46]} color="#4a2f22" />
      <Box pos={[0, 0.8, 0.22]} size={[0.44, 0.5, 0.06]} color="#4a2f22" />
      <Cyl pos={[0, 0.22, 0]} r={0.025} h={0.44} color="#c9ccd1" metal={0.8} seg={8} />
      <Cyl pos={[0, 0.02, 0]} r={0.25} h={0.04} color="#c9ccd1" metal={0.8} seg={5} />
    </group>
  )
}

export function Laptop({ pos, rotY = 0 }) {
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <Box pos={[0, 0.01, 0]} size={[0.34, 0.02, 0.24]} color="#9ca3af" metal={0.6} />
      <Box pos={[0, 0.13, -0.12]} size={[0.34, 0.24, 0.015]} color="#111827" rot={[-0.2, 0, 0]} />
    </group>
  )
}

export function Monitor({ pos, rotY = 0, w = 0.6 }) {
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <Box pos={[0, 0.3, 0]} size={[w, w * 0.56, 0.03]} color="#0b1220" emissive="#1e4a8a" emissiveIntensity={0.7} />
      <Box pos={[0, 0.05, 0]} size={[0.06, 0.1, 0.06]} color="#222" />
      <Box pos={[0, 0.005, 0]} size={[0.25, 0.01, 0.16]} color="#222" />
    </group>
  )
}

export function Hydrant({ pos, rotY = 0 }) {
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <Box pos={[0, 0.85, 0]} size={[0.6, 1.2, 0.18]} color="#cf2a24" />
      <Box pos={[0, 0.9, 0.095]} size={[0.5, 0.5, 0.01]} color="#f5f5f5" />
    </group>
  )
}

export function Speaker({ pos, rotY = 0 }) {
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <Cyl pos={[0, 0.7, 0]} r={0.025} h={1.4} color="#111" seg={6} />
      <Cyl pos={[0, 0.02, 0]} r={0.35} h={0.04} color="#111" seg={3} />
      <Box pos={[0, 1.65, 0]} size={[0.45, 0.75, 0.38]} color="#0f0f12" rough={0.5} />
      <Cyl pos={[0, 1.5, -0.2]} r={0.14} h={0.02} color="#222" rot={[Math.PI / 2, 0, 0]} />
    </group>
  )
}
