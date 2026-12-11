import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { CHAIR_SEATS, SOFA_SEATS, SEAT_BY_ID, COLORS } from '../data/venue'
import { useStore, getState, setHover, selectSeat, isSeatBooked } from '../store'

const box = (w, h, d) => new THREE.BoxGeometry(w, h, d)

const CHAIR_PARTS = [
  { geo: box(0.44, 0.46, 0.44), off: [0, 0.23, 0], role: 'body' },
  { geo: box(0.44, 0.52, 0.07), off: [0, 0.72, 0.2], role: 'body' },
  { geo: box(0.47, 0.11, 0.13), off: [0, 0.62, 0.2], role: 'accent' },
]
const SOFA_PARTS = [
  { geo: box(0.74, 0.3, 0.74), off: [0, 0.3, 0], role: 'body' },
  { geo: box(0.74, 0.55, 0.16), off: [0, 0.65, 0.3], role: 'body' },
  { geo: box(0.12, 0.3, 0.74), off: [-0.31, 0.5, 0], role: 'body' },
  { geo: box(0.12, 0.3, 0.74), off: [0.31, 0.5, 0], role: 'body' },
  { geo: box(0.32, 0.3, 0.08), off: [0, 0.62, 0.2], role: 'accent' },
]

const C = {
  chairBody: new THREE.Color('#f8fafc'), chairAccent: new THREE.Color('#2bb5b0'),
  sofaBody: new THREE.Color('#a7afb8'), sofaAccent: new THREE.Color('#2bb5b0'),
  bookedBody: new THREE.Color('#9ca3af'), bookedAccent: new THREE.Color('#4b5563'),
  selBody: new THREE.Color('#fcd34d'), selAccent: new THREE.Color('#f97316'),
  dim: new THREE.Color('#1b2538'),
  fAvail: new THREE.Color(COLORS.available), fBooked: new THREE.Color(COLORS.booked), fSel: new THREE.Color(COLORS.selected),
}
const tmpObj = new THREE.Object3D()

function seatColors(seat, status, filter) {
  const sofa = seat.kind === 'sofa'
  if (filter !== 'all') {
    if (status !== filter) return [C.dim, C.dim]
    const c = status === 'available' ? C.fAvail : status === 'booked' ? C.fBooked : C.fSel
    return [c, c]
  }
  if (status === 'booked') return [C.bookedBody, C.bookedAccent]
  if (status === 'selected') return [C.selBody, C.selAccent]
  return sofa ? [C.sofaBody, C.sofaAccent] : [C.chairBody, C.chairAccent]
}

function SeatGroup({ seats, parts }) {
  const refs = useRef([])
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.85 }), [])
  const selectedId = useStore((s) => (s.selected?.type === 'seat' ? s.selected.id : null))
  const booked = useStore((s) => s.bookedSeats)
  const filter = useStore((s) => s.filter)

  useLayoutEffect(() => {
    parts.forEach((p, pi) => {
      const m = refs.current[pi]
      if (!m) return
      seats.forEach((s, i) => {
        tmpObj.position.set(s.x + p.off[0], p.off[1], s.z + p.off[2])
        tmpObj.updateMatrix()
        m.setMatrixAt(i, tmpObj.matrix)
      })
      m.instanceMatrix.needsUpdate = true
      m.computeBoundingSphere()
    })
  }, [seats, parts])

  useLayoutEffect(() => {
    const st = getState()
    parts.forEach((p, pi) => {
      const m = refs.current[pi]
      if (!m) return
      seats.forEach((s, i) => {
        const status = isSeatBooked(st, s.id) ? 'booked' : selectedId === s.id ? 'selected' : 'available'
        const [body, accent] = seatColors(s, status, filter)
        m.setColorAt(i, p.role === 'body' ? body : accent)
      })
      if (m.instanceColor) m.instanceColor.needsUpdate = true
    })
  }, [seats, parts, selectedId, booked, filter])

  const onMove = (e) => {
    e.stopPropagation()
    if (getState().mode === 'pov') return
    const seat = seats[e.instanceId]
    if (seat) { setHover({ type: 'seat', id: seat.id }); document.body.style.cursor = 'pointer' }
  }
  const onOut = () => { setHover(null); document.body.style.cursor = 'auto' }
  const onClick = (e) => {
    e.stopPropagation()
    if (e.delta > 5 || getState().mode === 'pov') return
    const seat = seats[e.instanceId]
    if (seat) selectSeat(seat.id)
  }

  return (
    <>
      {parts.map((p, i) => (
        <instancedMesh
          key={i}
          ref={(el) => (refs.current[i] = el)}
          args={[p.geo, mat, seats.length]}
          onPointerMove={onMove}
          onPointerOut={onOut}
          onClick={onClick}
        />
      ))}
    </>
  )
}

function HoverHighlight() {
  const hover = useStore((s) => s.hover)
  const selected = useStore((s) => s.selected)
  const seatId = hover?.type === 'seat' ? hover.id : selected?.type === 'seat' ? selected.id : null
  const seat = seatId ? SEAT_BY_ID[seatId] : null
  if (!seat) return null
  const isHover = hover?.type === 'seat'
  return (
    <mesh position={[seat.x, 0.5, seat.z]} raycast={() => null}>
      <boxGeometry args={[0.62, 1.05, 0.62]} />
      <meshBasicMaterial color={isHover ? '#5eead4' : '#fbbf24'} transparent opacity={0.28} depthWrite={false} />
    </mesh>
  )
}

export default function SeatLayer() {
  return (
    <group>
      <SeatGroup seats={CHAIR_SEATS} parts={CHAIR_PARTS} />
      <SeatGroup seats={SOFA_SEATS} parts={SOFA_PARTS} />
      <HoverHighlight />
    </group>
  )
}
