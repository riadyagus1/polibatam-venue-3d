import { useLayoutEffect, useMemo, useRef } from 'react'
import { useStore } from '../store'
import * as THREE from 'three'
import { Box, Slab, Panel, Cyl, Cutaway, PovOnly } from './Prims'
import { Pouf, Plant, RoundTable, MeetingChair, TV } from './Furniture'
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

// ---------------- Sayap Kiri: lantai polygon sesuai Frame 59 ----------------
// Dinding luar kiri LURUS VERTIKAL di x=-34, hanya pojok kiri atas yang diagonal.
// A(-20,-12) B(-26,-12) C(-34,-6) D(-34,12) E(-20,12) — Shape XY(a,b) → world(a,0,-b)
function LeftWingFloor() {
  const shape = useMemo(() => {
    const s = new THREE.Shape()
    s.moveTo(-20, 12)   // A → world (-20, 0, -12)
    s.lineTo(-26, 12)   // B → world (-26, 0, -12)
    s.lineTo(-34, 6)    // C → world (-34, 0, -6)
    s.lineTo(-34, -12)  // D → world (-34, 0, 12)
    s.lineTo(-20, -12)  // E → world (-20, 0, 12)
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
  // Sayap Kiri (Frame 59): dinding luar kiri VERTIKAL di x=-34, diagonal hanya pojok kiri atas
  // A(-20,-12) B(-26,-12) C(-34,-6) D(-34,12) E(-20,12)
  return (
    <group>
      {/* Selubung luar gedung */}
      <Slab x0={-26} x1={-19.85} z0={-12.15} z1={-11.85} y1={HR} color={WALL} />
      <Slab x0={-34.15} x1={26.15} z0={15.85} z1={16.15} y1={HC} color={WALL} />
      <Slab x0={25.85} x1={26.15} z0={-12.15} z1={16} y1={HC} color={WALL} />
      <Slab x0={19.85} x1={26.15} z0={-12.15} z1={-11.85} y1={HC} color={WALL} />
      {/* Dinding selatan kolom kanan (Coworking), Interactive Lounge terbuka ke Prefunction */}
      <Slab x0={-24.15} x1={-19.9} z0={11.85} z1={12.15} y1={HC} color={WALL} />
      <Slab x0={19.85} x1={26.15} z0={11.85} z1={12.15} y1={HC} color={WALL} />
      {/* Diagonal pojok kiri atas B(-26,-12)→C(-34,-6), panjang=10m */}
      <Box pos={[-30, HR / 2, -9]} rot={[0, Math.atan2(-6, -8), 0]} size={[10, HR, 0.3]} color={WALL} />
      {/* Dinding vertikal kiri x=-34 (z=-6..12) */}
      <Slab x0={-34.15} x1={-33.85} z0={-6} z1={12.15} y1={HR} color={WALL} />

      {/* Dinding dalam Sayap Kiri — layout Frame 59 */}
      {/* Partisi vertikal Interactive | kolom kanan (x=-24, z=-6..12) — 4 segmen untuk 3 bukaan pintu */}
      <Slab x0={-24.1} x1={-23.9} z0={-6} z1={-3.55} y1={HR} color={WALL} />
      <Slab x0={-24.1} x1={-23.9} z0={-2.45} z1={1.95} y1={HR} color={WALL} />
      <Slab x0={-24.1} x1={-23.9} z0={3.05} z1={6.95} y1={HR} color={WALL} />
      <Slab x0={-24.1} x1={-23.9} z0={8.05} z1={12.1} y1={HR} color={WALL} />
      {/* Dinding barat Toilet Umum (x=-24, z=-12..-6) — sisi kiri ruang toilet */}
      <Slab x0={-24.1} x1={-23.9} z0={-12.15} z1={-6} y1={HR} color={WALL} />
      {/* Toilet | VIP Lounge (z=-6) — bukaan pintu di x=-22 */}
      <Slab x0={-24.1} x1={-22.55} z0={-6.1} z1={-5.9} y1={HR} color={WALL} />
      <Slab x0={-21.45} x1={-19.9} z0={-6.1} z1={-5.9} y1={HR} color={WALL} />
      {/* VIP Lounge | Meeting Rooms (z=0) */}
      <Slab x0={-24.1} x1={-19.9} z0={-0.1} z1={0.1} y1={HR} color={WALL} />
      {/* Meeting Rooms | Coworking (z=10) */}
      <Slab x0={-24.1} x1={-19.9} z0={9.9} z1={10.1} y1={HR} color={WALL} />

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

      {/* 2 pasang pintu ganda dari Lobby/Void ke Interactive Lounge (x=-34) */}
      <GreyDoor pos={[-34.08, 0, 0.0]} rotY={Math.PI / 2} />
      <GreyDoor pos={[-34.08, 0, 1.3]} rotY={Math.PI / 2} />
      <GreyDoor pos={[-34.08, 0, 5.0]} rotY={Math.PI / 2} />
      <GreyDoor pos={[-34.08, 0, 6.3]} rotY={Math.PI / 2} />
      {/* Pintu Toilet → VIP Lounge (z=-6, x=-22) */}
      <GreyDoor pos={[-22, 0, -6.0]} rotY={Math.PI} />
      {/* Pintu VIP Lounge → Interactive Lounge (x=-24, z=-3) */}
      <GreyDoor pos={[-23.9, 0, -3]} rotY={Math.PI / 2} />
      {/* Pintu Meeting Room 1 → Interactive Lounge (x=-24, z=2.5) */}
      <GreyDoor pos={[-23.9, 0, 2.5]} rotY={Math.PI / 2} />
      {/* Pintu Meeting Room 2 → Interactive Lounge (x=-24, z=7.5) */}
      <GreyDoor pos={[-23.9, 0, 7.5]} rotY={Math.PI / 2} />
    </group>
  )
}

// ---------------- Koridor (props) ----------------
function CorridorProps() {
  return (
    <group>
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

// ---------------- Toilet Umum (pojok kanan atas kolom kanan, x=-24..-20, z=-12..-6) ----------------
function ToiletUmum() {
  return (
    <group>
      {/* 4 bilik WC sepanjang dinding atas (z=-12) */}
      {[-23.3, -22.4, -21.5, -20.5].map((x) => (
        <group key={x}>
          <Box pos={[x, 0.95, -11.3]} size={[0.75, 1.9, 0.75]} color="#e0ddd8" />
          <Box pos={[x, 0.22, -11.6]} size={[0.3, 0.44, 0.5]} color="#f4f4f0" />
          <Box pos={[x, 1.0, -10.95]} size={[0.68, 1.8, 0.04]} color="#6b4a36" />
        </group>
      ))}
      {/* Partisi antar bilik */}
      {[-22.85, -21.95, -21.05].map((x) => (
        <Box key={x} pos={[x, 0.95, -11.1]} size={[0.04, 1.9, 1.1]} color="#888480" />
      ))}
      {/* Meja wastafel (z=-7) */}
      <Box pos={[-22, 0.82, -7.0]} size={[3.8, 0.06, 0.5]} color="#c9c6bf" />
      <Box pos={[-22, 0.4, -6.98]} size={[3.6, 0.8, 0.42]} color="#cdbb9a" />
      {/* Wastafel mangkuk */}
      {[-23.1, -22.0, -20.9].map((x) => (
        <Box key={x} pos={[x, 0.88, -7.0]} size={[0.46, 0.1, 0.38]} color="#f8f8f4" rough={0.2} />
      ))}
      {/* Cermin */}
      {[-23.1, -22.0, -20.9].map((x) => (
        <Box key={x} pos={[x, 1.62, -6.82]} size={[0.6, 1.0, 0.03]} color="#aec8d8" metal={0.7} rough={0.05} />
      ))}
    </group>
  )
}

// ---------------- VIP Lounge & Music Studio (kolom kanan, x=-24..-20, z=-6..0) ----------------
function VIPLoungeMusicStudio() {
  return (
    <group>
      {/* Sofa tosca kecil di sisi utara (z=-5.5) */}
      <Box pos={[-22, 0.44, -5.6]} size={[2.4, 0.46, 0.85]} color={COLORS.tosca} />
      <Box pos={[-22, 0.88, -5.95]} size={[2.4, 0.78, 0.26]} color={COLORS.toscaDark} />
      {/* 2 armchair mustard */}
      {[[-23.5, -4.3], [-20.5, -4.3]].map(([ax, az], i) => (
        <group key={i}>
          <Box pos={[ax, 0.42, az]} size={[0.78, 0.44, 0.78]} color={COLORS.mustard} />
          <Box pos={[ax, 0.84, az - 0.4]} size={[0.78, 0.78, 0.22]} color="#c08020" />
        </group>
      ))}
      {/* Meja bundar kecil */}
      <RoundTable pos={[-22, 0, -3.8]} r={0.42} />
      {/* Music Studio area (z=-2.5..0): keyboard + gitar */}
      <Box pos={[-22, 0.76, -1.6]} size={[1.4, 0.07, 0.34]} color="#1a1a1a" />
      <Box pos={[-21.4, 0.56, -1.6]} size={[0.06, 0.4, 0.34]} color="#2a2a2a" />
      <Box pos={[-22.6, 0.56, -1.6]} size={[0.06, 0.4, 0.34]} color="#2a2a2a" />
      <Box pos={[-20.4, 0.88, -0.5]} size={[0.12, 1.3, 0.26]} color="#8B4513" rough={0.7} />
      <Cyl pos={[-23.5, 0.28, -0.6]} r={0.34} h={0.26} color="#c0392b" seg={14} />
    </group>
  )
}

// ---------------- Interactive Lounge (kolom kiri, x=-34..-24, z=-6..12) ----------------
function InteractiveSittingArea() {
  return (
    <group>
      {/* Plafon oval drop ceiling di tengah lounge */}
      <mesh position={[-29, 3.6, 3]} rotation={[Math.PI / 2, 0, 0]} scale={[1.5, 1.0, 1.0]}>
        <circleGeometry args={[3.2, 36]} />
        <meshStandardMaterial color="#c8b89a" roughness={0.55} />
      </mesh>
      <pointLight position={[-29, 3.4, 3]} intensity={22} distance={11} color="#fff8e1" />
      {/* 2 meja bundar dengan pouf warna-warni */}
      {[[-30, 1], [-28, 7]].map(([cx, cz], i) => (
        <group key={i}>
          <RoundTable pos={[cx, 0, cz]} r={0.65} />
          {[0, Math.PI / 2, Math.PI, -Math.PI / 2].map((a, j) => (
            <Pouf key={j} pos={[cx + Math.cos(a) * 1.2, 0, cz + Math.sin(a) * 1.2]}
              color={[COLORS.tosca, COLORS.mustard, COLORS.gray, '#e8c08a'][j]} r={0.38} sx={1.05} />
          ))}
        </group>
      ))}
      {/* Interactive TV berdiri (di dinding z=-6 atas, menghadap ke bawah) */}
      <Box pos={[-29, 0.12, -5.6]} size={[0.5, 0.24, 0.5]} color="#1a1a1a" />
      <Box pos={[-29, 1.15, -5.52]} size={[1.3, 0.85, 0.08]} color="#111" metal={0.4} />
      <Panel pos={[-29, 1.15, -5.47]} size={[1.2, 0.76]} color="#0d2a3a" />
      {/* Tanaman hias sudut */}
      <Plant pos={[-33.2, 0, -5]} s={0.9} />
      <Plant pos={[-25, 0, -5]} s={0.8} pot="#e8e4d8" />
      <Plant pos={[-33.2, 0, 10.5]} s={0.85} pot="#d4c8b4" />
      <Plant pos={[-25, 0, 10.5]} s={0.8} />
    </group>
  )
}

// ---------------- Meeting Room 1 & 2 (kolom kanan, x=-24..-20, z=0..10) ----------------
function MeetingPartition({ open }) {
  if (open) {
    // Folded to the side walls when rooms are combined
    return (
      <group>
        <Box pos={[-23.75, 1.9, 5]} rot={[0, Math.PI / 2, 0]} size={[0.1, 3.8, 0.85]} color="#7a5c2a" rough={0.6} />
        <Box pos={[-20.25, 1.9, 5]} rot={[0, Math.PI / 2, 0]} size={[0.1, 3.8, 0.85]} color="#7a5c2a" rough={0.6} />
      </group>
    )
  }
  return (
    <group>
      {/* Partisi tertutup — 4 panel kayu berukir */}
      {[-1.425, -0.475, 0.475, 1.425].map((dx) => (
        <group key={dx}>
          <Box pos={[-22 + dx, 1.9, 5]} size={[0.9, 3.8, 0.1]} color="#8B6914" rough={0.65} />
          <Panel pos={[-22 + dx, 1.9, 4.95]} size={[0.84, 3.6]} map={carvedDoor()} rough={0.6} />
        </group>
      ))}
    </group>
  )
}

function MeetingRooms({ combined }) {
  const tableColor = '#f5f5ef'
  const tableRough = 0.88

  return (
    <group>
      {/* TV dinding utara (z=0), layar menghadap selatan ke dalam ruang */}
      <TV pos={[-22, 0, 0.3]} rotY={0} w={combined ? 2.0 : 1.6} stand />
      <Box pos={[-22, 1.9, -0.04]} size={[4.0, 3.8, 0.06]} color="#f0ece2" rough={0.9} />

      {combined ? (
        /* ── COMBINED MODE: U-shape besar merentang z=1..9 ── */
        <>
          {/* Batang belakang U */}
          <Box pos={[-22, 0.39, 8.35]} size={[3.4, 0.78, 0.7]} color={tableColor} rough={tableRough} />
          <Box pos={[-22, 0.79, 8.35]} size={[3.3, 0.04, 0.6]} color="#e8e8e2" rough={0.5} />
          {/* Lengan kiri U (z=1..8) */}
          <Box pos={[-23.3, 0.39, 4.5]} size={[0.65, 0.78, 7.0]} color={tableColor} rough={tableRough} />
          <Box pos={[-23.3, 0.79, 4.5]} size={[0.56, 0.04, 6.9]} color="#e8e8e2" rough={0.5} />
          {/* Lengan kanan U */}
          <Box pos={[-20.7, 0.39, 4.5]} size={[0.65, 0.78, 7.0]} color={tableColor} rough={tableRough} />
          <Box pos={[-20.7, 0.79, 4.5]} size={[0.56, 0.04, 6.9]} color="#e8e8e2" rough={0.5} />
          {/* Kursi belakang (3) — menghadap TV di z=0.3 */}
          {[-23.1, -22.0, -20.9].map((x) => (
            <MeetingChair key={x} x={x} z={9.05} face={0} />
          ))}
          {/* Kursi lengan kiri (5) */}
          {[1.5, 3.0, 4.5, 6.0, 7.5].map((z) => (
            <MeetingChair key={z} x={-23.9} z={z} face={Math.PI / 2} />
          ))}
          {/* Kursi lengan kanan (5) */}
          {[1.5, 3.0, 4.5, 6.0, 7.5].map((z) => (
            <MeetingChair key={z} x={-20.1} z={z} face={-Math.PI / 2} />
          ))}
        </>
      ) : (
        /* ── SPLIT MODE: 2 kamar terpisah ── */
        <>
          {/* ── MEETING ROOM 1 (z=0..5) ── */}
          <Box pos={[-22, 0.39, 3.65]} size={[3.4, 0.78, 0.7]} color={tableColor} rough={tableRough} />
          <Box pos={[-23.3, 0.39, 2.1]} size={[0.65, 0.78, 2.5]} color={tableColor} rough={tableRough} />
          <Box pos={[-20.7, 0.39, 2.1]} size={[0.65, 0.78, 2.5]} color={tableColor} rough={tableRough} />
          <Box pos={[-22, 0.79, 3.65]} size={[3.3, 0.04, 0.6]} color="#e8e8e2" rough={0.5} />
          <Box pos={[-23.3, 0.79, 2.1]} size={[0.56, 0.04, 2.4]} color="#e8e8e2" rough={0.5} />
          <Box pos={[-20.7, 0.79, 2.1]} size={[0.56, 0.04, 2.4]} color="#e8e8e2" rough={0.5} />
          {[-23.1, -22.0, -20.9].map((x) => (
            <MeetingChair key={x} x={x} z={4.55} face={0} />
          ))}
          {[1.0, 2.0, 3.0].map((z) => (
            <MeetingChair key={z} x={-23.9} z={z} face={Math.PI / 2} />
          ))}
          {[1.0, 2.0, 3.0].map((z) => (
            <MeetingChair key={z} x={-20.1} z={z} face={-Math.PI / 2} />
          ))}

          {/* ── MEETING ROOM 2 (z=5..10) ── */}
          <TV pos={[-22, 0, 9.7]} rotY={Math.PI} w={1.6} stand />
          <Box pos={[-22, 1.9, 10.04]} size={[4.0, 3.8, 0.06]} color="#f0ece2" rough={0.9} />
          <Box pos={[-22, 0.39, 5.35]} size={[3.4, 0.78, 0.7]} color={tableColor} rough={tableRough} />
          <Box pos={[-23.3, 0.39, 6.9]} size={[0.65, 0.78, 2.5]} color={tableColor} rough={tableRough} />
          <Box pos={[-20.7, 0.39, 6.9]} size={[0.65, 0.78, 2.5]} color={tableColor} rough={tableRough} />
          <Box pos={[-22, 0.79, 5.35]} size={[3.3, 0.04, 0.6]} color="#e8e8e2" rough={0.5} />
          <Box pos={[-23.3, 0.79, 6.9]} size={[0.56, 0.04, 2.4]} color="#e8e8e2" rough={0.5} />
          <Box pos={[-20.7, 0.79, 6.9]} size={[0.56, 0.04, 2.4]} color="#e8e8e2" rough={0.5} />
          {[-23.1, -22.0, -20.9].map((x) => (
            <MeetingChair key={x} x={x} z={5.45} face={Math.PI} />
          ))}
          {[7.0, 8.0, 9.0].map((z) => (
            <MeetingChair key={z} x={-23.9} z={z} face={Math.PI / 2} />
          ))}
          {[7.0, 8.0, 9.0].map((z) => (
            <MeetingChair key={z} x={-20.1} z={z} face={-Math.PI / 2} />
          ))}
        </>
      )}

      <MeetingPartition open={combined} />
    </group>
  )
}

// ---------------- Common Coworking Space (kolom kanan, x=-24..-20, z=10..12) ----------------
function CommonCoworking() {
  return (
    <group>
      {/* Meja kerja L-shape (compact 4m×2m) */}
      <Box pos={[-22, 0.74, 11.6]} size={[3.6, 0.07, 0.5]} color="#ddd8ce" />
      <Box pos={[-23.4, 0.74, 10.9]} size={[0.5, 0.07, 1.6]} color="#ddd8ce" />
      {/* Laptop */}
      {[[-23.1, 11.5], [-22.1, 11.5], [-21.0, 11.5]].map(([lx, lz], i) => (
        <group key={i}>
          <Box pos={[lx, 0.78, lz]} size={[0.32, 0.025, 0.24]} color="#c0c0c0" />
          <Box pos={[lx, 0.9, lz + 0.11]} rot={[-0.38, 0, 0]} size={[0.31, 0.2, 0.015]} color="#1a1a1a" />
        </group>
      ))}
      {/* Kursi kerja */}
      {[[-23.1, 11.1], [-22.1, 11.1], [-21.0, 11.1], [-23.4, 10.3]].map(([cx, cz], i) => (
        <MeetingChair key={i} x={cx} z={cz} face={cz > 11.0 ? 0 : Math.PI / 2} />
      ))}
      <Plant pos={[-20.3, 0, 11.7]} s={0.5} pot="#e0dbd0" />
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
  const combined = useStore((s) => s.meetingCombined)
  return (
    <group>
      <Floors />
      <Cutaway>
        <Walls />
      </Cutaway>
      <CorridorProps />
      <ToiletUmum />
      <VIPLoungeMusicStudio />
      <InteractiveSittingArea />
      <MeetingRooms combined={combined} />
      <CommonCoworking />
      <EastEnd />
      <PovOnly>
        <Ceil x0={-38} x1={26} z0={12} z1={16} y={HC} dots={grid(-36, 24, 13, 15, 4)} />
        {/* Plafon Toilet (kolom kanan, atas) */}
        <Ceil x0={-24} x1={-20} z0={-12} z1={-6} y={HR} dots={grid(-23.5, -20.5, -11.5, -6.5, 2)} />
        {/* Plafon Sayap Kiri (Interactive Lounge + VIP + Meeting + Coworking) */}
        <Ceil x0={-34} x1={-20} z0={-6} z1={12} y={HR} dots={grid(-33, -21, -5, 11, 4)} />
        {/* Plafon Storage Room timur */}
        <Ceil x0={20} x1={26} z0={-12} z1={12} y={HC} dots={grid(21.5, 24.5, -10, 11, 3)} />
      </PovOnly>
    </group>
  )
}
