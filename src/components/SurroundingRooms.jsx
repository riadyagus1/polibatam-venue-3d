import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Box, Slab, Panel, Cyl, Cutaway, PovOnly } from './Prims'
import { Pouf, Plant, RoundTable, MeetingChair } from './Furniture'
import { COLORS, GATES, LATTICE, PILASTERS } from '../data/venue'
import {
  marbleCream, marbleGreen, marbleWhite, fabricWall, slats, carvedDoor, lattice,
  backdropTexture, labelTexture, woodPlank,
} from '../utils/textures'

const WALL = '#ece8df'
const HC = 4.6 // tinggi koridor
const HR = 3.8 // tinggi ruangan

function LightDots({ pts, y }) {
  const ref = useRef()
  useLayoutEffect(() => {
    const o = new THREE.Object3D()
    pts.forEach(([x, z], i) => { o.position.set(x, y - 0.02, z); o.rotation.set(Math.PI / 2, 0, 0); o.updateMatrix(); ref.current.setMatrixAt(i, o.matrix) })
    ref.current.instanceMatrix.needsUpdate = true
  }, [pts, y])
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, pts.length]} raycast={() => null}>
      <circleGeometry args={[0.12, 14]} />
      <meshStandardMaterial color="#fff" emissive="#fff" emissiveIntensity={2} toneMapped={false} />
    </instancedMesh>
  )
}

function Ceil({ x0, x1, z0, z1, y, color = '#f0f2f4', dots = [] }) {
  return (
    <group>
      <Panel pos={[(x0 + x1) / 2, y, (z0 + z1) / 2]} rot={[Math.PI / 2, 0, 0]} size={[x1 - x0, z1 - z0]} color={color} />
      {dots.length > 0 && <LightDots pts={dots} y={y} />}
    </group>
  )
}

const grid = (x0, x1, z0, z1, step) => {
  const a = []
  for (let x = x0; x <= x1 + 0.01; x += step) for (let z = z0; z <= z1 + 0.01; z += step) a.push([x, z])
  return a
}

function GreyDoor({ pos, rotY = 0 }) {
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <Box pos={[0, 1.07, 0]} size={[1.05, 2.18, 0.1]} color="#141414" />
      <Box pos={[0, 1.0, 0.06]} size={[0.88, 2.0, 0.04]} color="#a6a6a1" />
      <Box pos={[0, 1.45, 0.085]} size={[0.14, 0.2, 0.01]} color="#1d2a30" />
      <Box pos={[0, 1.2, 0.085]} size={[0.14, 0.2, 0.01]} color="#1d2a30" />
      <Box pos={[0.32, 1.0, 0.1]} size={[0.03, 0.03, 0.08]} color="#d0d3d8" metal={0.8} />
    </group>
  )
}

function Plaque({ pos, rotY = 0, text, w = 0.5, h = 0.35 }) {
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <Box pos={[0, 0, 0]} size={[w, h, 0.02]} color="#8f959c" metal={0.6} rough={0.4} />
      <Panel pos={[0, 0, 0.012]} size={[w - 0.04, h - 0.04]} map={labelTexture(text, { w: 256, h: 180, font: '800 34px Arial', fg: '#0b0b0b' })} transparent />
    </group>
  )
}

function Gantry({ x, text }) {
  return (
    <group>
      {[12.2, 15.8].map((z) => <Box key={z} pos={[x, 2.2, z]} size={[0.2, 4.4, 0.2]} color={COLORS.toscaDark} />)}
      <Box pos={[x, 4.0, 14]} size={[0.32, 0.7, 3.8]} color={COLORS.tosca} />
      {[1, -1].map((s) => (
        <Panel key={s} pos={[x + s * 0.17, 4.0, 14]} rotY={s * Math.PI / 2} size={[3.6, 0.6]} transparent
          map={labelTexture(text, { w: 1024, h: 160, font: '700 44px Arial', fg: '#06191a', align: 'left' })} />
      ))}
    </group>
  )
}

// ---------------- Sayap Kiri: lantai polygon mengikuti CAD ----------------
// Vertices (world): A(-20,-12), B(-24,-12), C(-35,-1), D(-27,7), E(-24,12), F(-20,12)
// Shape XY(a, b) → world (a, 0, -b)
function LeftWingFloor() {
  const shape = useMemo(() => {
    const s = new THREE.Shape()
    s.moveTo(-20, 12)   // A → world (-20, 0, -12)
    s.lineTo(-24, 12)   // B → world (-24, 0, -12)
    s.lineTo(-35, 1)    // C → world (-35, 0, -1)
    s.lineTo(-27, -7)   // D → world (-27, 0, 7)
    s.lineTo(-24, -12)  // E → world (-24, 0, 12)
    s.lineTo(-20, -12)  // F → world (-20, 0, 12)
    s.closePath()
    return s
  }, [])
  return (
    <mesh position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <shapeGeometry args={[shape]} />
      <meshStandardMaterial color="#b8c9c9" roughness={0.55} metalness={0.05} />
    </mesh>
  )
}

function Floors() {
  const flat = [-Math.PI / 2, 0, 0]
  return (
    <group>
      <Box pos={[-6, -0.2, 2]} size={[66, 0.4, 30]} color="#c9c1ac" />
      {/* Koridor Prefunction */}
      <Panel pos={[-6, 0.004, 14]} rot={flat} size={[64, 4]} map={marbleCream(22, 1.4)} rough={0.3} />
      <Panel pos={[-6, 0.009, 14.2]} rot={flat} size={[64, 2.7]} map={marbleGreen(26, 1.2)} rough={0.28} />
      {/* Sayap Kiri: lantai polygon mengikuti denah CAD (A–B–C–D–E–F) */}
      <LeftWingFloor />
      {/* Ujung timur: Storage Room tunggal (koridor + gudang) */}
      <Panel pos={[23, 0.004, 0]} rot={flat} size={[6, 24]} color="#cfd2d6" rough={0.75} />
    </group>
  )
}

// ---------------- Dinding ----------------
function Walls() {
  // Sayap Kiri (polygon CAD): A(-20,-12) B(-24,-12) C(-35,-1) D(-27,7) E(-24,12) F(-20,12)
  // BC: dx=-11 dz=11 rotY=atan2(-11,-11); CD: dx=8 dz=8 rotY=atan2(-8,8); DE: dx=3 dz=5 rotY=atan2(-5,3)
  return (
    <group>
      {/* Selubung luar gedung — sisi utara (z=-12), sisi selatan koridor (z=16), sisi timur (x=26) */}
      <Slab x0={-24} x1={-19.85} z0={-12.15} z1={-11.85} y1={HR} color={WALL} />
      <Slab x0={-38.15} x1={26.15} z0={15.85} z1={16.15} y1={HC} color={WALL} />
      <Slab x0={25.85} x1={26.15} z0={-12.15} z1={16} y1={HC} color={WALL} />
      <Slab x0={19.85} x1={26.15} z0={-12.15} z1={-11.85} y1={HC} color={WALL} />
      <Slab x0={-24} x1={-20} z0={11.85} z1={12.15} y1={HC} color={WALL} />
      <Slab x0={19.85} x1={26.15} z0={11.85} z1={12.15} y1={HC} color={WALL} />
      {/* Dinding diagonal B→C (-24,-12)→(-35,-1), panjang √242 ≈ 15.56 m, rotY=atan2(-11,-11)=-3π/4 */}
      <Box pos={[-29.5, HR / 2, -6.5]} rot={[0, Math.atan2(-11, -11), 0]} size={[Math.hypot(11, 11), HR, 0.3]} color={WALL} />
      {/* Dinding diagonal C→D (-35,-1)→(-27,7), panjang √128 ≈ 11.31 m, rotY=atan2(-8,8)=-π/4 */}
      <Box pos={[-31, HR / 2, 3]} rot={[0, Math.atan2(-8, 8), 0]} size={[Math.hypot(8, 8), HR, 0.3]} color={WALL} />
      {/* Dinding diagonal D→E (-27,7)→(-24,12), panjang √34 ≈ 5.83 m, rotY=atan2(-5,3) */}
      <Box pos={[-25.5, HR / 2, 9.5]} rot={[0, Math.atan2(-5, 3), 0]} size={[Math.hypot(3, 5), HR, 0.3]} color={WALL} />

      {/* Dinding dalam Sayap Kiri */}
      {/* Partisi vertikal x=-23.5 (pemisah Prep Rooms timur dari Restrooms/Foyer barat), z=-9..6 */}
      <Slab x0={-23.6} x1={-23.4} z0={-9} z1={6} y1={HR} color={WALL} />
      {/* Partisi horizontal z=-4 (pemisah Restrooms utara dari Foyer selatan), x=-33..-23.5 */}
      <Slab x0={-33} x1={-23.4} z0={-4.1} z1={-3.9} y1={HR} color={WALL} />
      {/* Sekat Prep Rooms (x=-23.5..-20) horizontal di z=-4, z=1 */}
      {[-4, 1].map((z) => <Slab key={z} x0={-23.5} x1={-20} z0={z - 0.1} z1={z + 0.1} y1={HR} color={WALL} />)}

      {/* Dekor koridor - dinding utara (menghadap hall) */}
      <Panel pos={[3, 1.45, 12.16]} size={[46, 2.9]} map={fabricWall(30, 2)} />
      <Box pos={[3, 3.125, 12.32]} size={[46, 0.45, 0.32]} color={COLORS.tosca} />
      <Box pos={[3, 3.42, 12.24]} size={[46, 0.04, 0.16]} color="#ffe1a6" emissive="#ffd48a" emissiveIntensity={2} />
      <Panel pos={[3, 4.0, 12.16]} size={[46, 1.2]} map={slats(23, 1)} />
      {PILASTERS.map((x) => (
        <Box key={x} pos={[x, 1.5, 12.38]} size={[0.5, 3.0, 0.4]} color="#e3ddd0" map={marbleWhite(1, 2)} rough={0.35} />
      ))}
      {LATTICE.map((x) => (
        <group key={x}>
          <Box pos={[x, 1.45, 12.2]} size={[2.6, 2.8, 0.06]} color="#5a3820" />
          <Panel pos={[x, 1.45, 12.24]} size={[2.4, 2.6]} map={lattice()} />
        </group>
      ))}
      {GATES.map((x, i) => (
        <group key={x}>
          <Box pos={[x, 1.5, 12.24]} size={[2.5, 3.0, 0.1]} color="#5a3820" />
          <Panel pos={[x, 1.4, 12.3]} size={[2.0, 2.7]} map={carvedDoor()} rough={0.6} />
          {[-0.07, 0.07].map((d) => <Box key={d} pos={[x + d, 1.3, 12.34]} size={[0.025, 0.8, 0.03]} color="#d0d3d8" metal={0.8} />)}
          <Panel pos={[x, 3.125, 12.5]} size={[1.4, 0.34]} map={labelTexture(`GATE ${i + 1}`, { w: 512, h: 128, font: '800 80px "Segoe UI", Arial', fg: '#08201f' })} transparent />
        </group>
      ))}

      {/* Dekor koridor - dinding selatan (fasad lengkung, kaca) */}
      <Panel pos={[-6, 1.45, 15.84]} rotY={Math.PI} size={[64, 2.9]} map={fabricWall(42, 2)} />
      <Box pos={[-6, 3.125, 15.68]} size={[64, 0.45, 0.32]} color={COLORS.tosca} />
      <Panel pos={[-6, 4.0, 15.84]} rotY={Math.PI} size={[64, 1.2]} map={slats(32, 1)} />
      {[-10, -2, 6, 14, 22].map((x) => (
        <Box key={x} pos={[x, 1.5, 15.8]} size={[3.2, 2.0, 0.05]} color="#2b4a66" metal={0.6} rough={0.1} opacity={0.75} />
      ))}

      {/* Pintu Storage Room (ujung timur) */}
      <GreyDoor pos={[22.5, 0, 12.24]} rotY={0} />
      <Plaque pos={[24.1, 1.5, 12.2]} text={'Storage\nRoom'} w={0.5} />

      {/* Pintu Prep Rooms (sisi timur di x=-20, masuk ke Hall 1) */}
      {[-6.5, -1.5, 3.5].map((z, i) => (
        <group key={z}>
          <GreyDoor pos={[-19.9, 0, z]} rotY={Math.PI / 2} />
          <GreyDoor pos={[-20.1, 0, z]} rotY={-Math.PI / 2} />
          <Plaque pos={[-19.73, 1.5, z + 0.95]} rotY={Math.PI / 2} text={`Prep ${i + 1}`} w={0.5} />
        </group>
      ))}
      {/* Pintu Restrooms (dinding selatan Restrooms di z=-4) */}
      <GreyDoor pos={[-27, 0, -3.72]} rotY={0} />
      <GreyDoor pos={[-27, 0, -4.28]} rotY={Math.PI} />
      <Plaque pos={[-25.5, 1.5, -3.7]} text={'Restrooms'} w={0.5} />
      {/* Pintu West Foyer (dinding timur Foyer di x=-23.5, masuk ke koridor Prep) */}
      <GreyDoor pos={[-23.6, 0, 2]} rotY={-Math.PI / 2} />
      <Plaque pos={[-23.78, 1.5, 2.95]} rotY={-Math.PI / 2} text={'West Foyer\n& Lounge'} w={0.6} />
      {/* Plaque West Entrance di puncak lancip D */}
      <Plaque pos={[-28.5, 1.6, 8.5]} rotY={Math.atan2(-5, 3)} text={'West Entrance'} w={0.65} />
      {/* Plaque Prep / Support Rooms — menghadap Hall 1 */}
      <Plaque pos={[-19.73, 2.6, -8]} rotY={Math.PI / 2} text={'Prep / Support'} w={0.7} />
    </group>
  )
}

// ---------------- Koridor (props) ----------------
function CorridorProps() {
  return (
    <group>
      <Gantry x={-24} text={'• West Foyer & Lounge   • Restrooms\n• Prep / Support Rooms   • West Entrance'} />
      <Gantry x={17.6} text={'• Prefunction Area   • R. Operator\n• Hall 1, 2 & 3   • Storage & Toilet'} />
      {/* Photo booth backdrop (dinding selatan koridor) */}
      <Box pos={[-14.5, 0.12, 15.0]} size={[3.4, 0.24, 1.7]} color="#e9dfc7" map={woodPlank(1, 1, '#d8c7a4')} />
      <Box pos={[-14.5, 1.75, 15.78]} size={[3.3, 3.0, 0.06]} color="#5a3b2a" />
      <Panel pos={[-14.5, 1.75, 15.73]} rotY={Math.PI} size={[3.1, 2.9]} map={backdropTexture()} />
      <Box pos={[-12.9, 0.84, 14.6]} size={[0.5, 1.2, 0.5]} color="#1f3a6e" />
      <Box pos={[-14.7, 0.66, 14.4]} size={[1.4, 0.1, 0.5]} color={COLORS.tosca} />
      {[-0.55, 0.55].map((d) => <Box key={d} pos={[-14.7 + d, 0.45, 14.4]} size={[0.05, 0.42, 0.4]} color="#c8a46a" />)}
      <Plant pos={[-16.4, 0.24, 14.8]} s={0.7} />
      {/* Pouf & tanaman koridor */}
      {[[-5, 14.2], [11, 14.0]].map(([x, z]) => (
        <group key={x}>
          <Pouf pos={[x, 0, z]} color={COLORS.gray} r={0.4} sx={1.3} />
          <Pouf pos={[x + 0.7, 0, z - 0.5]} color={COLORS.mustard} r={0.38} sx={1.2} />
          <Pouf pos={[x + 0.8, 0, z + 0.4]} color={COLORS.tosca} r={0.36} sx={1.1} />
        </group>
      ))}
      <Pouf pos={[-9, 0, 13.6]} color="#2f3b45" r={0.36} sx={1.3} />
      <Pouf pos={[-8.2, 0, 14.4]} color={COLORS.tosca} r={0.34} sx={1.1} />
      <Pouf pos={[2, 0, 13.6]} color="#2f3b45" r={0.36} sx={1.3} />
      <Pouf pos={[2.8, 0, 14.4]} color={COLORS.mustard} r={0.34} sx={1.1} />
      <Plant pos={[3.5, 0, 15.4]} s={1.15} pot="#f2f0ea" />
      <Plant pos={[15.5, 0, 15.3]} s={1.0} />
      <Plant pos={[-20, 0, 15.3]} s={1.0} />
      <Plant pos={[-30, 0, 15.3]} s={1.0} />
    </group>
  )
}

// ---------------- Restrooms (sepanjang dinding BC, 4 cubicle + wastafel) ----------------
function Restrooms() {
  // Group di midpoint BC, rotated -3π/4 agar local +x = arah B→C
  // Local -z = interior (SE dari BC), local +z = luar bangunan (NW)
  return (
    <group position={[-29.5, 0, -6.5]} rotation={[0, -3 * Math.PI / 4, 0]}>
      {[-4, -2, 0, 2].map((lx) => (
        <group key={lx} position={[lx, 0, -0.9]}>
          {/* Pintu depan cubicle (menghadap interior) */}
          <Box pos={[0, 0.95, -0.6]} size={[1.6, 1.9, 0.04]} color="#6b4a36" />
          {/* Partisi samping antar cubicle */}
          <Box pos={[0.85, 0.95, 0]} size={[0.04, 1.9, 1.2]} color="#6b4a36" />
          {/* Toilet fixture */}
          <Box pos={[0, 0.2, 0.4]} size={[0.38, 0.4, 0.55]} color="#fafafa" />
        </group>
      ))}
      {/* Meja wastafel sepanjang local z=-3 (sejajar kemiringan dinding) */}
      <Box pos={[0, 0.82, -3]} size={[9, 0.06, 0.6]} color="#c9c6bf" />
      <Box pos={[0, 0.4, -3]} size={[8.8, 0.8, 0.5]} color="#cdbb9a" />
      {[-3.5, -1.5, 0.5, 2.5].map((lx) => (
        <Box key={lx} pos={[lx, 1.7, -3.3]} size={[0.6, 1.2, 0.04]} color="#111" metal={0.7} rough={0.1} />
      ))}
    </group>
  )
}

// ---------------- West Foyer & Lounge (area sudut lancip D) ----------------
function Foyer() {
  return (
    <group>
      {/* 2 cluster meja bundar + 4 kursi tiap cluster */}
      {[[-28, 2], [-26, 6]].map(([cx, cz], i) => (
        <group key={i}>
          <RoundTable pos={[cx, 0, cz]} r={0.55} />
          {[0, Math.PI / 2, Math.PI, -Math.PI / 2].map((a, j) => (
            <MeetingChair key={j} x={cx + Math.cos(a) * 0.95} z={cz + Math.sin(a) * 0.95} face={a + Math.PI} />
          ))}
        </group>
      ))}
      {/* Tanaman hias & pouf di foyer */}
      <Plant pos={[-30, 0, 4]} s={0.9} />
      <Plant pos={[-24.5, 0, 9]} s={0.8} pot="#e8e4d8" />
      <Pouf pos={[-30.5, 0, 6]} color={COLORS.tosca} r={0.4} sx={1.2} />
      <Pouf pos={[-25.5, 0, 3]} color={COLORS.mustard} r={0.38} sx={1.2} />
    </group>
  )
}

// ---------------- Prep / Support Rooms (deretan 3 ruang menempel dinding kiri Hall 1) ----------------
function PrepRooms() {
  return (
    <group>
      {[-6.5, -1.5, 3.5].map((cz, i) => (
        <group key={i}>
          {/* Deretan meja kecil memanjang di tengah ruang */}
          <Box pos={[-22, 0.74, cz]} size={[2.5, 0.04, 1.2]} color="#d9c9ad" />
          <Box pos={[-22.2, 0.74, cz - 0.3]} size={[0.04, 0.72, 0.6]} color="#b9a37c" />
          <Box pos={[-21.8, 0.74, cz + 0.3]} size={[0.04, 0.72, 0.6]} color="#b9a37c" />
          {/* Kursi mengitari meja */}
          <MeetingChair x={-22.5} z={cz - 1} face={Math.PI} />
          <MeetingChair x={-21.5} z={cz - 1} face={Math.PI} />
          <MeetingChair x={-22.5} z={cz + 1} face={0} />
          <MeetingChair x={-21.5} z={cz + 1} face={0} />
          {/* Tanaman sudut */}
          <Plant pos={[-23.2, 0, cz + 1.8]} s={0.5} />
        </group>
      ))}
    </group>
  )
}

// ---------------- West Entrance: tangga eksterior miring di luar dinding DE ----------------
function ExteriorStairs() {
  const rot = Math.atan2(-5, 3)
  const L = Math.hypot(3, 5)
  // SW normal (keluar dari DE): (-5, 3) / L
  const nx = -5 / L
  const nz = 3 / L
  return (
    <group>
      {/* Landing paving utama di luar DE */}
      <Box pos={[-25.5 + nx * 1.6, 0.015, 9.5 + nz * 1.6]} rot={[0, rot, 0]} size={[L + 1, 0.04, 2]} color="#8b8f94" rough={0.85} />
      {/* 3 step batu menurun */}
      {[0.5, 1.0, 1.5].map((off, i) => (
        <Box key={i}
          pos={[-25.5 + nx * off, 0.015 - i * 0.02, 9.5 + nz * off]}
          rot={[0, rot, 0]}
          size={[L - 0.5 * off, 0.06, 0.35]}
          color="#aeb2b6"
          rough={0.9}
        />
      ))}
      {/* Railing poles di sudut landing */}
      {[[-27.8, 7.8], [-24.8, 12.8]].map(([x, z], i) => (
        <Cyl key={i} pos={[x, 0.5, z]} r={0.04} h={1.0} color="#1b1f26" seg={8} />
      ))}
      {/* Tanaman hias flanking entrance */}
      <Plant pos={[-28.2, 0, 7.5]} s={0.9} pot="#e8e4d8" />
      <Plant pos={[-25.2, 0, 13]} s={0.9} pot="#e8e4d8" />
    </group>
  )
}

// ---------------- Ujung timur: Storage Room (satu area penuh) ----------------
function EastEnd() {
  return (
    <group>
      {[-10.5, -7, -3.5, 0, 3.5, 7, 10.5].map((z) => (
        <group key={z}>
          <Box pos={[25.4, 1.0, z]} size={[0.5, 2.0, 2.4]} color="#3b3f45" />
          {[0.4, 0.9, 1.4, 1.9].map((y) => <Box key={y} pos={[25.12, y, z]} size={[0.06, 0.03, 2.3]} color="#8d949c" />)}
        </group>
      ))}
      {[-10, -6, -2, 2, 6, 10].map((z) => <Box key={z} pos={[21, 0.4, z]} size={[1.2, 0.8, 1.4]} color="#b9a37c" />)}
    </group>
  )
}

export default function SurroundingRooms() {
  return (
    <group>
      <Floors />
      <Cutaway>
        <Walls />
      </Cutaway>
      <CorridorProps />
      <Restrooms />
      <Foyer />
      <PrepRooms />
      <ExteriorStairs />
      <EastEnd />
      <PovOnly>
        <Ceil x0={-38} x1={26} z0={12} z1={16} y={HC} dots={grid(-36, 24, 13, 15, 4)} />
        {/* Plafon Sayap Kiri (Restrooms + Foyer + Prep Rooms) */}
        <Ceil x0={-35} x1={-20} z0={-12} z1={12} y={HR} dots={grid(-30, -22, -10, 10, 4)} />
        {/* Plafon Storage Room timur */}
        <Ceil x0={20} x1={26} z0={-12} z1={12} y={HC} dots={grid(21.5, 24.5, -10, 11, 3)} />
      </PovOnly>
    </group>
  )
}
