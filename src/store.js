import { useSyncExternalStore } from 'react'
import {
  ZONES, SEAT_BY_ID, BASE_BOOKED, OVERVIEW_CAM, EYE, neighborSeat,
} from './data/venue'

// Store ringan (tanpa dependensi) yang bisa dipakai di dalam & luar <Canvas>.
const listeners = new Set()

let state = {
  mode: 'overview', // overview | zone | pov
  hallOpen: true,
  meetingCombined: true,
  filter: 'all', // all | available | booked | selected
  focusZone: null,
  selected: null, // {type:'seat'|'zone', id}
  hover: null,
  pov: null,
  drawerOpen: false,
  camGoal: { key: 0, pos: OVERVIEW_CAM.pos, target: OVERVIEW_CAM.target },
  bookedSeats: {},
  bookedRooms: {},
  lastBooking: null,
  toast: null,
}

// Info kamera real-time untuk mini-map (tanpa re-render React)
export const camInfo = { x: 0, z: 0, dx: 0, dz: -1, mode: 'overview' }

export const getState = () => state
const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l) }
export function setState(patch) {
  state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) }
  listeners.forEach((l) => l())
}
export function useStore(selector = (s) => s) {
  return useSyncExternalStore(subscribe, () => selector(state), () => selector(state))
}

export const isSeatBooked = (s, id) => BASE_BOOKED.has(id) || id in s.bookedSeats

export function seatStatus(s, id) {
  if (isSeatBooked(s, id)) return 'booked'
  if (s.selected?.type === 'seat' && s.selected.id === id) return 'selected'
  return 'available'
}

export function zoneStatus(s, id) {
  const b = s.bookedRooms
  let booked = !!b[id]
  if (id === 'fullHall' && (b.hall1 || b.hall2 || b.hall3)) booked = true
  if (/^hall\d$/.test(id) && b.fullHall) booked = true
  if (id === 'meetingAll' && (b.meetingA || b.meetingB)) booked = true
  if (/^meeting[AB]$/.test(id) && b.meetingAll) booked = true
  if (booked) return 'booked'
  if (s.selected?.type === 'zone' && s.selected.id === id) return 'selected'
  return 'available'
}

export const STATUS_LABEL = { available: 'Tersedia', booked: 'Terbooking', selected: 'Dipilih' }

// ---------- Actions ----------
export function setHover(h) {
  const cur = state.hover
  if (cur === h || (cur && h && cur.type === h.type && cur.id === h.id)) return
  setState({ hover: h })
}

export function setFilter(filter) { setState({ filter }) }

export function flyToZone(id) {
  const s = state
  let zid = id
  if (/^hall\d$/.test(id) && s.hallOpen) zid = 'fullHall'
  if (/^meeting[AB]$/.test(id) && s.meetingCombined) zid = 'meetingAll'
  const z = ZONES[zid]
  if (!z) return
  const same = s.mode === 'zone' && s.focusZone === zid
  setState({
    mode: 'zone', focusZone: zid, selected: { type: 'zone', id: zid }, drawerOpen: true, pov: null,
    lastBooking: null,
    camGoal: same ? s.camGoal : { key: s.camGoal.key + 1, pos: z.cam.pos, target: z.cam.target },
  })
}

export function backToOverview() {
  setState((s) => ({
    mode: 'overview', focusZone: null, selected: null, drawerOpen: false, pov: null, lastBooking: null,
    camGoal: { key: s.camGoal.key + 1, pos: OVERVIEW_CAM.pos, target: OVERVIEW_CAM.target },
  }))
}

export function enterZonePov(zoneId) {
  const z = ZONES[zoneId]
  if (!z) return
  setState((s) => ({
    mode: 'pov', focusZone: zoneId, selected: { type: 'zone', id: zoneId }, drawerOpen: false,
    pov: { key: (s.pov?.key || 0) + 1, pos: z.pov.pos, yaw: z.pov.yaw, pitch: 0, label: `${z.name} — POV`, zoneId },
    lastBooking: null,
  }))
}

export function selectSeat(id, { keepView = false } = {}) {
  const seat = SEAT_BY_ID[id]
  if (!seat) return
  setState((s) => ({
    mode: 'pov', selected: { type: 'seat', id }, drawerOpen: true, lastBooking: null, hover: null,
    focusZone: s.focusZone,
    pov: {
      key: (s.pov?.key || 0) + 1, pos: [seat.x, EYE, seat.z], yaw: 0, pitch: -0.04,
      label: seat.label, seatId: id, keepView,
    },
  }))
}

export function moveSeat(dir) {
  const sel = state.selected
  if (sel?.type !== 'seat') return
  const n = neighborSeat(SEAT_BY_ID[sel.id], dir)
  if (n) selectSeat(n.id, { keepView: true })
}

export function closeDrawer() {
  setState((s) => ({
    drawerOpen: false,
    selected: s.mode === 'pov' ? s.selected : null,
  }))
}
export function openDrawer() { setState({ drawerOpen: true }) }

function relocateForToggle(patch) {
  const s = { ...state, ...patch }
  let focus = s.focusZone
  const map = {}
  if (patch.hallOpen !== undefined && /^(hall\d|fullHall)$/.test(focus || '')) {
    focus = patch.hallOpen ? 'fullHall' : 'hall2'
  }
  if (patch.meetingCombined !== undefined && /^meeting/.test(focus || '')) {
    focus = patch.meetingCombined ? 'meetingAll' : 'meetingA'
  }
  if (focus !== s.focusZone) {
    map.focusZone = focus
    if (s.selected?.type === 'zone') map.selected = { type: 'zone', id: focus }
    if (s.mode === 'zone') {
      map.camGoal = { key: s.camGoal.key + 1, pos: ZONES[focus].cam.pos, target: ZONES[focus].cam.target }
    }
    if (s.mode === 'pov' && s.pov?.zoneId) {
      map.pov = { ...s.pov, key: s.pov.key + 1, zoneId: focus, pos: ZONES[focus].pov.pos, label: `${ZONES[focus].name} — POV` }
    }
  }
  return { ...patch, ...map }
}

export function toggleHall(open) { setState(relocateForToggle({ hallOpen: open ?? !state.hallOpen })) }
export function toggleMeeting(combined) { setState(relocateForToggle({ meetingCombined: combined ?? !state.meetingCombined })) }

export function confirmBooking(form) {
  const s = state
  const sel = s.selected
  if (!sel) return
  const code = 'PB-' + Math.random().toString(36).slice(2, 7).toUpperCase()
  const rec = { ...form, code }
  const name = sel.type === 'seat' ? SEAT_BY_ID[sel.id].label : ZONES[sel.id].name
  if (sel.type === 'seat') setState({ bookedSeats: { ...s.bookedSeats, [sel.id]: rec } })
  else setState({ bookedRooms: { ...s.bookedRooms, [sel.id]: rec } })
  setState({ lastBooking: { ...rec, name }, toast: `Booking ${code} berhasil: ${name}` })
  setTimeout(() => { if (state.toast?.includes(code)) setState({ toast: null }) }, 4000)
}
