import { useMemo, useState, useEffect } from 'react'
import { Html } from '@react-three/drei'
import {
  useStore, setHover, flyToZone, zoneStatus, seatStatus, STATUS_LABEL,
} from '../store'
import { ZONES, SEAT_BY_ID, COLORS, activeZoneIds } from '../data/venue'

const STATUS_COLOR = { available: COLORS.available, booked: COLORS.booked, selected: COLORS.selected }

// Bidang lantai tak terlihat untuk hover/klik zona + overlay status
function ZonePlane({ id }) {
  const z = ZONES[id]
  const hover = useStore((s) => (s.hover?.type === 'zone' && s.hover.id === id))
  const selected = useStore((s) => s.selected?.type === 'zone' && s.selected.id === id)
  const filter = useStore((s) => s.filter)
  const status = useStore((s) => zoneStatus(s, id))
  const mode = useStore((s) => s.mode)
  if (!z || id === 'vipSofa') return null
  const { x0, x1, z0, z1 } = z.rect
  let opacity = 0
  let color = COLORS.tosca
  if (filter !== 'all') {
    if (status === filter) { opacity = 0.32; color = STATUS_COLOR[status] }
  } else if (selected) { opacity = 0.2; color = COLORS.selected }
  else if (hover) { opacity = 0.18 }
  const interactive = mode !== 'pov'
  return (
    <mesh
      position={[(x0 + x1) / 2, z.kind === 'room' ? 0.06 : 0.04, (z0 + z1) / 2]}
      rotation={[-Math.PI / 2, 0, 0]}
      onPointerOver={interactive ? (e) => { e.stopPropagation(); setHover({ type: 'zone', id }); document.body.style.cursor = 'pointer' } : undefined}
      onPointerOut={interactive ? () => { setHover(null); document.body.style.cursor = 'auto' } : undefined}
      onClick={interactive ? (e) => { e.stopPropagation(); if (e.delta > 5) return; flyToZone(id) } : undefined}
    >
      <planeGeometry args={[x1 - x0, z1 - z0]} />
      <meshBasicMaterial color={color} transparent opacity={opacity} depthWrite={false} />
    </mesh>
  )
}

export function ZoneLayer() {
  const hallOpen = useStore((s) => s.hallOpen)
  const meetingCombined = useStore((s) => s.meetingCombined)
  const ids = useMemo(() => activeZoneIds(hallOpen, meetingCombined), [hallOpen, meetingCombined])
  return (
    <group>
      {ids.map((id) => <ZonePlane key={id} id={id} />)}
    </group>
  )
}

const PIN_IDS = (hallOpen, meetingCombined) => [
  'hall1', 'hall2', 'hall3', 'vipSofa', 'prefunction',
  'toiletUmum', 'vipLounge', 'interactiveArea',
  ...(meetingCombined ? ['meetingAll'] : ['meetingA', 'meetingB']),
  'coworking', 'operator-hall-1', 'operator-hall-2', 'operator-hall-3',
].map((id) => ({ id }))

function Pin({ id }) {
  const z = ZONES[id]
  const mode = useStore((s) => s.mode)
  const hallOpen = useStore((s) => s.hallOpen)
  const meetingCombined = useStore((s) => s.meetingCombined)
  const statusId = /^hall\d$/.test(id) && hallOpen ? 'fullHall'
    : /^meeting[AB]$/.test(id) && meetingCombined ? 'meetingAll'
    : id
  const status = useStore((s) => zoneStatus(s, statusId))
  const focus = useStore((s) => s.focusZone)
  const active = focus === id
    || (/^hall\d$/.test(id) && hallOpen && focus === 'fullHall')
    || (/^meeting[AB]$/.test(id) && meetingCombined && focus === 'meetingAll')
  if (mode === 'pov') return null
  return (
    <Html position={z.pin} center occlude={false} zIndexRange={[200, 0]} style={{ transition: 'opacity .3s', opacity: mode === 'zone' && !active ? 0.55 : 1 }}>
      <button
        onClick={() => flyToZone(id)}
        className={`group flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold tracking-wide text-slate-100 shadow-lg backdrop-blur-md transition hover:scale-110 ${
          active ? 'border-teal-300 bg-teal-500/30 ring-2 ring-teal-300/60' : 'border-slate-700 bg-slate-950/80 hover:border-teal-400'
        }`}
      >
        <span className="h-2 w-2 rounded-full" style={{ background: STATUS_COLOR[status], boxShadow: `0 0 8px ${STATUS_COLOR[status]}` }} />
        {z.short}
      </button>
      <div className="mx-auto h-4 w-px bg-gradient-to-b from-teal-300/80 to-transparent" />
    </Html>
  )
}

export function Pins() {
  const hallOpen = useStore((s) => s.hallOpen)
  const meetingCombined = useStore((s) => s.meetingCombined)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 100)
    return () => clearTimeout(timer)
  }, [])
  return <>{PIN_IDS(hallOpen, meetingCombined).map(({ id }) => <Pin key={`${id}-${ready}`} id={id} />)}</>
}

export function HoverTooltip() {
  const hover = useStore((s) => s.hover)
  const mode = useStore((s) => s.mode)
  const state = useStore((s) => s)
  if (!hover || mode === 'pov') return null
  let pos, title, lines, status
  if (hover.type === 'seat') {
    const seat = SEAT_BY_ID[hover.id]
    status = seatStatus(state, hover.id)
    pos = [seat.x, 1.5, seat.z]
    title = seat.label
    lines = [`Kapasitas: 1 ${seat.kind === 'sofa' ? 'armchair VIP' : 'kursi'}`]
  } else {
    const z = ZONES[hover.id]
    status = zoneStatus(state, hover.id)
    pos = [(z.rect.x0 + z.rect.x1) / 2, 1.2, (z.rect.z0 + z.rect.z1) / 2]
    title = z.name
    lines = [`Kapasitas: ${z.capacity} orang`]
  }
  return (
    <Html position={pos} center zIndexRange={[60, 0]} pointerEvents="none" style={{ pointerEvents: 'none' }}>
      <div className="-translate-y-12 whitespace-nowrap rounded-lg border border-slate-700 bg-slate-950/90 px-3 py-2 text-xs text-slate-100 shadow-xl backdrop-blur-md">
        <div className="font-semibold text-teal-200">{title}</div>
        {lines.map((l) => <div key={l} className="text-slate-300">{l}</div>)}
        <div className="mt-0.5 flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full" style={{ background: STATUS_COLOR[status] }} />
          <span className="text-slate-200">{STATUS_LABEL[status]}</span>
        </div>
      </div>
    </Html>
  )
}


// Penanda informasi (tidak interaktif) untuk ujung timur denah
export function InfoLabels() {
  const mode = useStore((s) => s.mode)
  if (mode === 'pov') return null
  const items = [
    { pos: [23, 3.2, 0], text: 'Storage Room' },
  ]
  return (
    <>
      {items.map((it) => (
        <Html key={it.text} position={it.pos} center zIndexRange={[20, 0]} pointerEvents="none" style={{ pointerEvents: 'none' }}>
          <div className="whitespace-nowrap rounded-md border border-slate-600 bg-slate-900/80 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-300 backdrop-blur-sm">
            {it.text}
          </div>
        </Html>
      ))}
    </>
  )
}