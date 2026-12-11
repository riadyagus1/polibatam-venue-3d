import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { MathUtils } from 'three'
import { Box, Panel } from './Prims'
import { fabricWall, slats } from '../utils/textures'

// Partisi lipat kedap suara: menumpuk (scale z -> kecil) ke dinding saat dibuka.
export default function FoldingPartition({ x, z0, length, dir = 1, open, h = 5.8, t = 0.24 }) {
  const ref = useRef()
  useFrame((_, dt) => {
    if (!ref.current) return
    ref.current.scale.z = MathUtils.damp(ref.current.scale.z, open ? 0.06 : 1, 3.2, Math.min(dt, 0.05))
  })
  const c = (dir * length) / 2
  return (
    <group position={[x, 0, z0]}>
      <group ref={ref} scale={[1, 1, open ? 0.06 : 1]}>
        <Box pos={[0, h / 2, c]} size={[t, h, length]} color="#d8d5cc" />
        {[1, -1].map((s) => (
          <Panel key={s} pos={[s * (t / 2 + 0.005), h / 2 - 0.1, c]} rotY={s * Math.PI / 2} size={[length, h - 0.4]}
            map={fabricWall(length / 1.6, (h - 0.4) / 1.6)} />
        ))}
        {[1, -1].map((s) => (
          <Panel key={'s' + s} pos={[s * (t / 2 + 0.01), h - 0.15, c]} rotY={s * Math.PI / 2} size={[length, 0.3]} map={slats(length * 2, 1)} />
        ))}
        <Box pos={[0, h + 0.03, c]} size={[t + 0.1, 0.08, length]} color="#9a9a96" metal={0.5} />
        {Array.from({ length: Math.floor(length / 1.5) + 1 }).map((_, i) => (
          <Box key={i} pos={[0, h / 2, dir * i * 1.5]} size={[t + 0.03, h - 0.3, 0.025]} color="#7a7a74" />
        ))}
      </group>
    </group>
  )
}
