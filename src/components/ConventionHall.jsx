import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Box, Slab, Panel, Cyl, Cutaway, PovOnly } from './Prims'
import { CoffeeTable, Speaker } from './Furniture'
import FoldingPartition from './FoldingPartition'
import SeatLayer from './SeatLayer'
import { useStore } from '../store'
import { HALL, HALL_CX, HALL_SPLIT_X, SOFA_TABLES, STAGE_W, VIDEOTRON_W, GATES, LATTICE, PILLARS } from '../data/venue'
import {
  marbleGreen, marbleCream, marbleWhite, fabricWall, wallTan, carpetBlue, carvedDoor, tumpalPanel,
  videotronTexture, labelTexture, garudaTexture, portraitTexture, flagPolibatam, flagMerahPutih, floorDecal, logoTexture,
} from '../utils/textures'

const WALL = '#ece8df'

function HallFloor() {
  return (
    <group>
      <Panel pos={[0, 0, 0]} rot={[-Math.PI / 2, 0, 0]} size={[40, 24]} map={marbleGreen(40 / 2.4, 24 / 2.4)} rough={0.28} metal={0.05} />
      {HALL_CX.map((cx) => (
        <group key={cx}>
          <mesh position={[cx, 0.006, -5.8]} rotation={[-Math.PI / 2, 0, 0]} scale={[6.3, 3.6, 1]}>
            <circleGeometry args={[1, 48]} />
            <meshStandardMaterial map={marbleCream(3, 2)} roughness={0.3} polygonOffset polygonOffsetFactor={-1} />
          </mesh>
          <mesh position={[cx - 2, 0.006, 8.4]} rotation={[-Math.PI / 2, 0, 0]} scale={[5.2, 2.2, 1]}>
            <circleGeometry args={[1, 48]} />
            <meshStandardMaterial map={marbleCream(3, 2)} roughness={0.3} polygonOffset polygonOffsetFactor={-1} />
          </mesh>
        </group>
      ))}
      <Panel pos={[0, 0.012, 2]} rot={[-Math.PI / 2, 0, 0]} size={[16, 4]} map={floorDecal()} transparent />
    </group>
  )
}

function Videotron({ cx, w, withEmblem }) {
  return (
    <group>
      <Box pos={[cx, 3.0, -11.86]} size={[w + 0.3, 3.25, 0.16]} color="#0a0a0c" rough={0.4} />
      <Panel pos={[cx, 3.0, -11.76]} size={[w, 3.0]} map={videotronTexture()} emissive="#ffffff" emissiveIntensity={1.05} toneMapped={false} />
      {withEmblem && (
        <>
          <Panel pos={[cx, 5.32, -11.82]} size={[1.3, 1.3]} map={garudaTexture()} transparent rough={0.5} />
          <Panel pos={[cx - 1.45, 5.32, -11.82]} size={[0.75, 1.0]} map={portraitTexture('PRESIDEN RI')} />
          <Panel pos={[cx + 1.45, 5.32, -11.82]} size={[0.75, 1.0]} map={portraitTexture('WAKIL PRESIDEN')} />
        </>
      )}
    </group>
  )
}

function Stage({ cx, hall }) {
  const sw = STAGE_W[hall - 1]
  const h2 = sw / 2
  return (
    <group>
      <Box pos={[cx, 0.275, -10.7]} size={[sw, 0.55, 2.6]} color="#8a5733" />
      <Panel pos={[cx, 0.556, -10.7]} rot={[-Math.PI / 2, 0, 0]} size={[sw, 2.6]} map={carpetBlue(sw / 2, 1.3)} />
      {/* modul panggung: garis sambungan */}
      {Array.from({ length: Math.round(sw / 2.4) - 1 }).map((_, i, a) => (
        <Box key={i} pos={[cx - h2 + ((i + 1) * sw) / (a.length + 1), 0.558, -10.7]} size={[0.02, 0.004, 2.6]} color="#1d3f6e" />
      ))}
      <Box pos={[cx - h2 - 0.45, 0.15, -10.3]} size={[0.9, 0.3, 0.55]} color="#3d79bd" />
      <Box pos={[cx - h2 - 0.45, 0.34, -10.8]} size={[0.9, 0.08, 0.5]} color="#3d79bd" />
      {/* Podium */}
      <group position={[cx + h2 - 1.6, 0.55, -10.1]}>
        <Box pos={[0, 0.55, 0]} size={[0.62, 1.1, 0.5]} color="#6b6b6b" />
        <Box pos={[0, 1.12, 0.02]} size={[0.7, 0.05, 0.56]} color="#b08a60" rot={[0.12, 0, 0]} />
        <Panel pos={[0, 0.7, 0.256]} size={[0.34, 0.27]} map={logoTexture('#ffffff')} />
      </group>
      {/* Bendera */}
      {[[-h2 + 0.7, 'id'], [h2 - 0.7, 'pb']].map(([dx, kind]) => (
        <group key={dx} position={[cx + dx, 0.55, -11.2]}>
          <Cyl pos={[0, 1.4, 0]} r={0.025} h={2.8} color="#c9ccd1" metal={0.8} seg={8} />
          <Cyl pos={[0, 2.82, 0]} r={0.05} h={0.06} color="#d9a514" metal={0.7} seg={10} />
          <Panel pos={[0.5, 2.3, 0]} size={[0.95, 0.63]} map={kind === 'id' ? flagMerahPutih() : flagPolibatam()} side={THREE.DoubleSide} />
          <Box pos={[0, 0.03, 0]} size={[0.35, 0.06, 0.35]} color="#222" />
        </group>
      ))}
      <Speaker pos={[cx + h2 + 0.6, 0, -9.7]} rotY={0.25} />
      <Speaker pos={[cx - h2 - 0.9, 0, -8.8]} rotY={-0.25} />
      <Videotron cx={cx} w={VIDEOTRON_W[hall - 1]} withEmblem={hall === 2} />
    </group>
  )
}
function Doors() {
  // Pintu kayu ukir Gate 1–5 pada dinding selatan (sisi dalam hall)
  return GATES.map((x) => (
    <group key={x}>
      <Box pos={[x, 1.45, 11.78]} size={[2.45, 2.95, 0.06]} color="#5a3820" />
      <Panel pos={[x, 1.35, 11.74]} rotY={Math.PI} size={[2.0, 2.7]} map={carvedDoor()} rough={0.6} />
    </group>
  ))
}

function ControlBooth({ x }) {
  // Ruang Operator per Hall: di belakang-tengah (dinding selatan), kaca one-way menghadap panggung.
  // Lokal: utara (depan, menghadap stage) di -z, selatan (belakang, menempel dinding hall) di +z.
  const w = 4.0  // lebar (x)
  const d = 2.3  // kedalaman (z): dari z=9.6 sampai z=11.9
  const h = 3.0  // tinggi
  const cz = 10.75
  return (
    <group position={[x, 0, cz]}>
      {/* Dinding timur & barat */}
      <Box pos={[w / 2, h / 2, 0]} size={[0.1, h, d]} color="#e6e2d8" />
      <Box pos={[-w / 2, h / 2, 0]} size={[0.1, h, d]} color="#e6e2d8" />
      {/* Plafon */}
      <Box pos={[0, h - 0.05, 0]} size={[w + 0.1, 0.1, d]} color="#2b3038" />
      {/* Dinding utara (menghadap stage): ambang bawah + kaca one-way + ambang atas */}
      <Box pos={[0, 0.3, -d / 2]} size={[w, 0.6, 0.12]} color="#2f3b45" />
      <Box pos={[0, 1.6, -d / 2]} size={[w * 0.95, 1.4, 0.06]} color="#06100f" metal={0.9} rough={0.05} opacity={0.42} />
      <Box pos={[0, 2.75, -d / 2]} size={[w, 0.5, 0.12]} color="#2b3038" />
      {/* Konsol operator + 3 monitor menghadap kaca (ke -z lokal) */}
      <Box pos={[0, 0.78, -0.45]} size={[w * 0.78, 0.05, 0.6]} color="#1b1f26" />
      <Box pos={[0, 0.39, -0.75]} size={[w * 0.76, 0.78, 0.05]} color="#2b3038" />
      {[-1.3, 0, 1.3].map((dx) => (
        <group key={dx} position={[dx, 0, -0.4]}>
          <Cyl pos={[0, 0.95, 0]} r={0.015} h={0.25} color="#333" seg={8} />
          <Box pos={[0, 1.22, 0]} size={[0.68, 0.42, 0.04]} color="#0a0a0a" />
          <Panel pos={[0, 1.22, -0.025]} rotY={Math.PI} size={[0.64, 0.38]} color="#1b3a5a" emissive="#2b4a7a" emissiveIntensity={0.7} toneMapped={false} />
        </group>
      ))}
      {/* Lampu indikator hijau di bibir kaca (terlihat dari hall) */}
      <Box pos={[0, 2.5, -d / 2 - 0.02]} size={[1.0, 0.04, 0.02]} color="#2ef2a0" emissive="#2ef2a0" emissiveIntensity={1.4} />
    </group>
  )
}
function CoveRect({ x0, x1, z0, z1, y = 5.82, w = 0.16, color = '#7ff3ea' }) {
  const m = { color, emissive: color, emissiveIntensity: 2.4, toneMapped: false }
  const L = x1 - x0, D = z1 - z0
  return (
    <group>
      {[[(x0 + x1) / 2, z0, L, w], [(x0 + x1) / 2, z1, L, w], [x0, (z0 + z1) / 2, w, D], [x1, (z0 + z1) / 2, w, D]].map(([x, z, sx, sz], i) => (
        <mesh key={i} position={[x, y, z]}>
          <boxGeometry args={[sx, 0.08, sz]} />
          <meshStandardMaterial {...m} />
        </mesh>
      ))}
    </group>
  )
}

function Downlights() {
  const ref = useRef()
  const pts = useMemo(() => {
    const a = []
    for (let x = -18; x <= 18; x += 4) for (let z = -8; z <= 10; z += 4) a.push([x, z])
    return a
  }, [])
  useLayoutEffect(() => {
    const o = new THREE.Object3D()
    pts.forEach(([x, z], i) => {
      o.position.set(x, 5.97, z); o.rotation.set(Math.PI / 2, 0, 0); o.updateMatrix(); ref.current.setMatrixAt(i, o.matrix)
    })
    ref.current.instanceMatrix.needsUpdate = true
  }, [pts])
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, pts.length]} raycast={() => null}>
      <circleGeometry args={[0.13, 16]} />
      <meshStandardMaterial color="#fff" emissive="#ffffff" emissiveIntensity={2} toneMapped={false} />
    </instancedMesh>
  )
}

export default function ConventionHall() {
  const hallOpen = useStore((s) => s.hallOpen)
  const [sx1, sx2] = HALL_SPLIT_X
  const coves = hallOpen
    ? [[-19.4, 19.4]]
    : [[-19.4, sx1 - 0.3], [sx1 + 0.3, sx2 - 0.3], [sx2 + 0.3, 19.4]]

  return (
    <group>
      <HallFloor />

      {/* Dinding utara (belakang panggung) & samping: tinggi penuh */}
      <Slab x0={-20.15} x1={20.15} z0={-12.15} z1={-11.85} y1={HALL.h} color={WALL} />
      <Panel pos={[0, 3, -11.84]} size={[40, 6]} map={wallTan(20, 3)} />
      {[-6.667, 6.667, -19.2, 19.2].map((x) => (
        <Panel key={x} pos={[x, 3.1, -11.83]} size={[1.0, 4.4]} map={tumpalPanel()} />
      ))}
      <Slab x0={-20.15} x1={-19.85} z0={-12} z1={12} y1={HALL.h} color={WALL} />
      <Panel pos={[-19.84, 2.95, 0]} rotY={Math.PI / 2} size={[24, 5.9]} map={fabricWall(24 / 1.5, 4)} />
      {[-8.5, -3, 2.5, 8].map((z) => (
        <Panel key={z} pos={[-19.82, 3.0, z]} rotY={Math.PI / 2} size={[1.1, 4.4]} map={tumpalPanel()} />
      ))}
      {/* Dinding timur */}
      <Slab x0={19.85} x1={20.15} z0={-12} z1={12} y1={HALL.h} color={WALL} />
      <Panel pos={[19.84, 2.95, 0]} rotY={-Math.PI / 2} size={[24, 5.9]} map={fabricWall(16, 4)} />
      {[-9, -4, 2, 7].map((z) => (
        <Panel key={z} pos={[19.82, 3.0, z]} rotY={-Math.PI / 2} size={[1.1, 4.4]} map={tumpalPanel()} />
      ))}
      {/* Dinding selatan, pilar & partisi (cutaway) */}
      <Cutaway>
        <Slab x0={-20.15} x1={20.15} z0={11.85} z1={12.15} y1={HALL.h} color={WALL} />
        <Panel pos={[0, 2.95, 11.84]} rotY={Math.PI} size={[40, 5.9]} map={fabricWall(40 / 1.5, 4)} />
        {LATTICE.map((x) => (
          <Panel key={x} pos={[x, 3.0, 11.82]} rotY={Math.PI} size={[1.2, 4.4]} map={tumpalPanel()} />
        ))}
        <Doors />
        {PILLARS.map((x) => (
          <Box key={x} pos={[x, 3, 11.45]} size={[0.7, 6, 0.7]} color="#d9d2c0" map={marbleWhite(1, 2.5)} rough={0.4} />
        ))}
        <FoldingPartition x={sx1} z0={-12} length={24} open={hallOpen} />
        {HALL_CX.map((cx, i) => <ControlBooth key={i} x={cx} />)}
        <FoldingPartition x={sx2} z0={-12} length={24} open={hallOpen} />
      </Cutaway>

      {HALL_CX.map((cx, i) => <Stage key={cx} cx={cx} hall={i + 1} />)}

      {SOFA_TABLES.map(([x, z], i) => <CoffeeTable key={i} pos={[x, 0, z]} w={1.1} d={0.6} />)}

      <SeatLayer />

      {/* Glow cove tosca plafon (selalu tampak) */}
      {coves.map(([a, b]) => <CoveRect key={a} x0={a} x1={b} z0={-11.4} z1={11.4} />)}
      <mesh position={[0, 5.9, 0]} rotation={[Math.PI / 2, 0, 0]} raycast={() => null}>
        <planeGeometry args={[39, 23]} />
        <meshBasicMaterial color="#3de0d0" transparent opacity={0.045} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>

      <PovOnly>
        <Panel pos={[0, HALL.h, 0]} rot={[Math.PI / 2, 0, 0]} size={[40, 24]} color="#eef1f4" />
        <Downlights />
      </PovOnly>
    </group>
  )
}
