import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Eye, X, ArrowLeft, ArrowRight, ArrowUp, ArrowDown, Users, Monitor, Volume2, Layers, Check,
  CalendarDays, Armchair, MapPin, Ticket, ChevronDown, ChevronUp, MousePointer2, ExternalLink,
} from 'lucide-react'
import Minimap from './Minimap'
import logoUrl from '../assets/polibatam-logo.png'
import {
  useStore, getState, STATUS_LABEL, seatStatus, zoneStatus, isSeatBooked,
  backToOverview, flyToZone, enterZonePov, moveSeat, closeDrawer, openDrawer,
  toggleHall, toggleMeeting, setFilter, confirmBooking, selectSeat,
} from '../store'
import {
  ZONES, SEAT_BY_ID, ALL_SEATS, UNITS, COLORS, STAGE_FRONT_Z, activeZoneIds,
} from '../data/venue'
import { getVenueMeta } from '../utils/integrity'

const _vm = getVenueMeta()

const glass = 'border border-slate-800 bg-slate-950/80 backdrop-blur-md'
const STATUS_COLOR = { available: COLORS.available, booked: COLORS.booked, selected: COLORS.selected }

function Segmented({ id, value, options, onChange }) {
  return (
    <div className="relative flex rounded-lg border border-slate-800 bg-slate-900/80 p-0.5">
      {options.map((o) => {
        const on = value === o.value
        return (
          <button
            key={String(o.value)}
            onClick={() => onChange(o.value)}
            className={`relative z-10 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${on ? 'text-slate-950' : 'text-slate-300 hover:text-white'}`}
          >
            {on && (
              <motion.span layoutId={id} className="absolute inset-0 -z-10 rounded-md bg-teal-300" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />
            )}
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

function Header() {
  return (
    <div className={`pointer-events-auto flex items-center gap-3 rounded-xl ${glass} px-3.5 py-2.5 shadow-xl`}>
      <img src={logoUrl} alt="Polibatam" className="h-11 w-11 shrink-0 rounded-lg bg-white object-contain p-0.5" />
      <div className="leading-tight">
        <div className="text-[13px] font-extrabold tracking-[0.12em] text-white">POLIBATAM AUDITORIUM</div>
        <div className="text-[11px] font-medium text-teal-300">3D Virtual Venue &amp; Seat Explorer</div>
      </div>
    </div>
  )
}

function Toolbar() {
  const hallOpen = useStore((s) => s.hallOpen)
  const meetingCombined = useStore((s) => s.meetingCombined)
  const filter = useStore((s) => s.filter)
  const drawer = useStore((s) => s.drawerOpen)
  const mode = useStore((s) => s.mode)
  return (
    <div
      className="pointer-events-none absolute top-4 left-4 right-4 flex flex-wrap items-start justify-end gap-2 transition-[padding] duration-300 lg:left-[430px]"
      style={{ paddingRight: drawer ? 410 : 0 }}
    >
      <div className={`pointer-events-auto flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl ${glass} p-2 shadow-xl`}>
        <div>
          <div className="mb-1 flex items-center gap-1 px-1 text-[9px] font-bold uppercase tracking-widest text-slate-400"><Layers size={10} /> Partisi Hall</div>
          <Segmented id="seg-hall" value={hallOpen} onChange={toggleHall}
            options={[{ value: true, label: 'Full Hall (Gabung)' }, { value: false, label: 'Split (3 Hall)' }]} />
        </div>
        <div>
          <div className="mb-1 flex items-center gap-1 px-1 text-[9px] font-bold uppercase tracking-widest text-slate-400"><Layers size={10} /> Partisi Meeting</div>
          <Segmented id="seg-meeting" value={meetingCombined} onChange={toggleMeeting}
            options={[{ value: true, label: 'Gabung (1 Ruang)' }, { value: false, label: 'Split (2 Ruang)' }]} />
        </div>
        <div>
          <div className="mb-1 px-1 text-[9px] font-bold uppercase tracking-widest text-slate-400">Filter Status</div>
          <div className="flex gap-1 rounded-lg border border-slate-800 bg-slate-900/80 p-0.5">
            {[['all', 'Semua', '#94a3b8'], ['available', 'Tersedia', COLORS.available], ['booked', 'Terbooking', COLORS.booked], ['selected', 'Dipilih', COLORS.selected]].map(([v, l, c]) => (
              <button key={v} onClick={() => setFilter(v)}
                className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition ${filter === v ? 'bg-slate-700 text-white ring-1 ring-teal-300/60' : 'text-slate-300 hover:bg-slate-800'}`}>
                <i className="inline-block h-2 w-2 rounded-full" style={{ background: c }} />{l}
              </button>
            ))}
          </div>
        </div>
        {mode !== 'overview' && (
          <button onClick={backToOverview} className="self-end rounded-lg bg-teal-300 px-3 py-2 text-xs font-bold text-slate-950 transition hover:bg-teal-200">
            ← Denah Atas
          </button>
        )}
      </div>
    </div>
  )
}

function ZoneNav() {
  const combined = useStore((s) => s.meetingCombined)
  const focus = useStore((s) => s.focusZone)
  const mode = useStore((s) => s.mode)
  const [open, setOpen] = useState(typeof window !== 'undefined' ? window.innerHeight > 800 : true)
  const ids = activeZoneIds(false, combined)
  return (
    <div className={`pointer-events-auto mt-3 w-[250px] rounded-xl ${glass} p-2 shadow-xl`}>
      <button onClick={() => setOpen(!open)} className="flex w-full items-center justify-between px-1.5 py-1 text-[10px] font-bold uppercase tracking-widest text-slate-400">
        <span className="flex items-center gap-1.5"><MapPin size={11} /> Zona Ruangan</span>
        {open ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
      </button>
      {open && (
        <div className="mt-1 flex flex-col gap-0.5">
          {ids.map((id) => {
            const z = ZONES[id]
            const on = mode !== 'overview' && focus === id
            return (
              <button key={id} onClick={() => flyToZone(id)}
                className={`flex items-center justify-between rounded-md px-2 py-1.5 text-left text-xs transition ${on ? 'bg-teal-400/20 text-teal-200' : 'text-slate-300 hover:bg-slate-800'}`}>
                <span>{z.name}</span>
                <span className="text-[10px] text-slate-500">{z.capacity}</span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

function StatusBadge({ status }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900 px-2.5 py-0.5 text-[11px] font-semibold text-slate-200">
      <i className="inline-block h-2 w-2 rounded-full" style={{ background: STATUS_COLOR[status] }} />
      {STATUS_LABEL[status]}
    </span>
  )
}

function Row({ icon: Icon, label, children }) {
  return (
    <div className="flex items-start gap-2.5 py-1.5 text-xs">
      <Icon size={14} className="mt-0.5 shrink-0 text-teal-300" />
      <div className="flex-1">
        <div className="text-[10px] uppercase tracking-wider text-slate-500">{label}</div>
        <div className="text-slate-200">{children}</div>
      </div>
    </div>
  )
}

const inputCls = 'w-full rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-2 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-teal-400 focus:ring-1 focus:ring-teal-400/50'

function BookingForm({ target, disabledReason, type }) {
  const [form, setForm] = useState({ event: '', date: new Date().toISOString().slice(0, 10), unit: UNITS[0] })
  const [err, setErr] = useState('')
  const last = useStore((s) => s.lastBooking)
  const done = last && last.name === target
  if (done) {
    return (
      <div className="rounded-xl border border-teal-400/40 bg-teal-500/10 p-3 text-sm">
        <div className="mb-1 flex items-center gap-2 font-bold text-teal-200"><Check size={16} /> Booking Terkirim</div>
        <div className="text-xs text-slate-300">Kode: <b className="text-white">{last.code}</b></div>
        <div className="text-xs text-slate-300">{last.event} · {last.date}</div>
        <div className="text-xs text-slate-400">{last.unit}</div>
      </div>
    )
  }
  const submit = (e) => {
    e.preventDefault()
    if (!form.event.trim()) return setErr('Nama kegiatan wajib diisi.')
    if (!form.date) return setErr('Tanggal wajib dipilih.')
    setErr('')
    confirmBooking(form)
  }
  return (
    <form onSubmit={submit} className="space-y-2.5">
      <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
        {type === 'seat' ? 'Booking Kursi (Simulasi)' : 'Ajukan Peminjaman Ruang (Simulasi)'}
      </div>
      <input className={inputCls} placeholder="Nama Kegiatan" value={form.event} disabled={!!disabledReason} onChange={(e) => setForm({ ...form, event: e.target.value })} />
      <input type="date" className={inputCls + ' [color-scheme:dark]'} value={form.date} disabled={!!disabledReason} onChange={(e) => setForm({ ...form, date: e.target.value })} />
      <select className={inputCls} value={form.unit} disabled={!!disabledReason} onChange={(e) => setForm({ ...form, unit: e.target.value })}>
        {UNITS.map((u) => <option key={u} className="bg-slate-900">{u}</option>)}
      </select>
      {err && <div className="text-xs text-rose-300">{err}</div>}
      <button type="submit" disabled={!!disabledReason}
        className="w-full rounded-lg bg-gradient-to-r from-teal-300 to-cyan-300 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:brightness-110 disabled:cursor-not-allowed disabled:from-slate-700 disabled:to-slate-700 disabled:text-slate-400">
        {disabledReason || 'Konfirmasi Booking'}
      </button>
    </form>
  )
}

function Drawer() {
  const open = useStore((s) => s.drawerOpen)
  const sel = useStore((s) => s.selected)
  const mode = useStore((s) => s.mode)
  const hallOpen = useStore((s) => s.hallOpen)
  const combined = useStore((s) => s.meetingCombined)
  const state = useStore((s) => s)

  let content = null
  if (open && sel) {
    if (sel.type === 'seat') {
      const seat = SEAT_BY_ID[sel.id]
      const status = seatStatus(state, sel.id)
      const booked = isSeatBooked(state, sel.id)
      const rec = state.bookedSeats[sel.id]
      const dist = (seat.z - STAGE_FRONT_Z).toFixed(1)
      content = (
        <>
          <Title name={seat.label} sub={`Hall ${seat.hall} · ${seat.kind === 'sofa' ? 'VIP Sofa' : 'Kursi Konferensi'}`} status={status} />
          <div className="divide-y divide-slate-800/80">
            <Row icon={Users} label="Kapasitas">1 {seat.kind === 'sofa' ? 'armchair VIP' : 'kursi'}</Row>
            <Row icon={Armchair} label="Tipe">{seat.kind === 'sofa' ? 'Sofa abu-abu + bantal tosca, meja kayu rangka hitam' : 'Kursi cover kain putih dengan pita tosca'}</Row>
            <Row icon={Monitor} label="Akses Videotron">Videotron Hall {seat.hall} · jarak ke panggung ± {dist} m</Row>
            <Row icon={Volume2} label="Audio">Speaker panggung + sound system hall</Row>
            <Row icon={Layers} label="Partisi">{hallOpen ? 'Terbuka — Grand Hall (garis pandang ke 3 videotron)' : 'Tertutup — Split Mode (Hall terpisah)'}</Row>
          </div>
          {mode !== 'pov' && (
            <button onClick={() => selectSeat(sel.id)} className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-teal-400/50 bg-teal-400/10 py-2 text-sm font-semibold text-teal-200 hover:bg-teal-400/20">
              <Eye size={15} /> Lihat dari Kursi Ini (POV)
            </button>
          )}
          <div className="mt-4">
            {rec ? (
              <div className="rounded-xl border border-slate-700 bg-slate-900/70 p-3 text-xs text-slate-300">
                Dibooking: <b className="text-white">{rec.event}</b> · {rec.date}<br />{rec.unit} · <span className="text-teal-300">{rec.code}</span>
              </div>
            ) : (
              <BookingForm key={sel.id} target={seat.label} type="seat" disabledReason={booked ? 'Kursi sudah terbooking' : ''} />
            )}
          </div>
        </>
      )
    } else {
      const z = ZONES[sel.id]
      const status = zoneStatus(state, sel.id)
      const rec = state.bookedRooms[sel.id]
      const free = z.kind === 'hall'
        ? ALL_SEATS.filter((s) => (z.hall === 0 || s.hall === z.hall) && !isSeatBooked(state, s.id)).length
        : null
      const partisi = z.kind === 'hall'
        ? (hallOpen ? 'Terbuka (Grand Hall Mode)' : 'Tertutup (Split Mode)')
        : /^meeting/.test(sel.id) ? (combined ? 'Terbuka — 1 ruang besar' : 'Tertutup — 2 ruang kecil') : null
      content = (
        <>
          <Title name={z.name} sub={z.kind === 'hall' ? 'Main Auditorium' : 'Zona Ruangan'} status={status} />
          <p className="mb-2 text-xs leading-relaxed text-slate-400">{z.desc}</p>
          <div className="divide-y divide-slate-800/80">
            <Row icon={Users} label="Kapasitas">{z.capacity} {z.kind === 'hall' || z.kind === 'sofa' ? 'kursi' : 'orang'}{free !== null && <span className="text-slate-400"> · {free} kursi masih tersedia</span>}</Row>
            <Row icon={Monitor} label="Videotron / Display">{z.kind === 'hall' ? (z.hall === 0 ? '3 videotron LED + Garuda & foto Presiden/Wapres' : `Videotron LED Hall ${z.hall}`) : /meeting|lounge|vip/i.test(z.id) ? 'TV presentasi / interactive display' : '—'}</Row>
            <Row icon={Volume2} label="Audio">{z.kind === 'hall' ? 'Sound system + speaker panggung' : 'Ambient & portable speaker'}</Row>
            {partisi && <Row icon={Layers} label="Partisi">{partisi}</Row>}
          </div>
          <ul className="mt-2 grid grid-cols-1 gap-1">
            {z.facilities.map((f) => (
              <li key={f} className="flex items-start gap-2 text-xs text-slate-300"><Check size={13} className="mt-0.5 shrink-0 text-teal-300" />{f}</li>
            ))}
          </ul>
          {mode !== 'pov' && (
            <button onClick={() => enterZonePov(sel.id)} className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-teal-400/50 bg-teal-400/10 py-2 text-sm font-semibold text-teal-200 hover:bg-teal-400/20">
              <Eye size={15} /> Lihat Sudut Pandang (POV)
            </button>
          )}
          <div className="mt-4">
            {!z.bookable ? (
              <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3 text-xs text-slate-400">Ruang internal — tidak tersedia untuk peminjaman umum.</div>
            ) : rec ? (
              <div className="rounded-xl border border-slate-700 bg-slate-900/70 p-3 text-xs text-slate-300">
                Dibooking: <b className="text-white">{rec.event}</b> · {rec.date}<br />{rec.unit} · <span className="text-teal-300">{rec.code}</span>
              </div>
            ) : (
              <BookingForm key={sel.id} target={z.name} type="zone" disabledReason={status === 'booked' ? 'Ruang sudah terbooking' : ''} />
            )}
          </div>
        </>
      )
    }
  }

  return (
    <AnimatePresence>
      {content && (
        <motion.aside
          key="drawer"
          initial={{ x: '105%' }} animate={{ x: 0 }} exit={{ x: '105%', transition: { duration: 0.08 } }}
          transition={{ type: 'spring', stiffness: 260, damping: 30 }}
          className={`pointer-events-auto absolute bottom-4 right-4 top-4 z-30 flex w-[390px] max-w-[calc(100vw-2rem)] flex-col rounded-2xl ${glass} shadow-2xl`}
        >
          <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5">
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-teal-300"><Ticket size={13} /> Detail & Booking</div>
            <button onClick={closeDrawer} className="rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-white" aria-label="Tutup"><X size={16} /></button>
          </div>
          <div className="flex-1 overflow-y-auto px-4 py-3">{content}</div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}

function Title({ name, sub, status }) {
  return (
    <div className="mb-3">
      <div className="text-[11px] uppercase tracking-wider text-slate-500">{sub}</div>
      <h2 className="mt-0.5 text-lg font-bold leading-snug text-white">{name}</h2>
      <div className="mt-1.5"><StatusBadge status={status} /></div>
    </div>
  )
}

function PovHud() {
  const mode = useStore((s) => s.mode)
  const pov = useStore((s) => s.pov)
  const drawer = useStore((s) => s.drawerOpen)
  if (mode !== 'pov' || !pov) return null
  const isSeat = !!pov.seatId
  const btn = 'flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-2 text-xs font-semibold text-slate-100 transition hover:border-teal-400 hover:bg-slate-800'
  return (
    <>
      <div className="pointer-events-none absolute top-24 left-1/2 -translate-x-1/2 lg:top-[88px]" style={{ marginLeft: drawer ? -200 : 0 }}>
        <div className={`rounded-full ${glass} px-4 py-1.5 text-center text-xs text-slate-200 shadow-lg`}>
          <span className="font-bold text-teal-300">POV 360°</span> · {pov.label}
          <div className="text-[10px] text-slate-400"><MousePointer2 size={10} className="mr-1 inline" />Drag untuk menengok · Scroll untuk zoom</div>
        </div>
      </div>
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="h-5 w-5 rounded-full border border-white/30" />
      </div>
      <div className="pointer-events-auto absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 flex-wrap items-center justify-center gap-2 rounded-2xl p-2" style={{ marginLeft: drawer ? -200 : 0 }}>
        <button className={btn + ' !border-teal-400/60 !bg-teal-400/15 !text-teal-100'} onClick={backToOverview}><ArrowLeft size={14} /> Kembali ke Denah Atas (Overview)</button>
        {isSeat && (
          <div className={`flex items-center gap-1 rounded-xl ${glass} p-1`}>
            <span className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">Pindah Kursi</span>
            <button className={btn} onClick={() => moveSeat('left')} title="Kursi kiri"><ArrowLeft size={14} /></button>
            <button className={btn} onClick={() => moveSeat('right')} title="Kursi kanan"><ArrowRight size={14} /></button>
            <button className={btn} onClick={() => moveSeat('front')} title="Baris depan"><ArrowUp size={14} /></button>
            <button className={btn} onClick={() => moveSeat('back')} title="Baris belakang"><ArrowDown size={14} /></button>
          </div>
        )}
        <button className={btn + ' !border-amber-400/60 !bg-amber-400/15 !text-amber-100'} onClick={openDrawer}>
          <CalendarDays size={14} /> {isSeat ? 'Booking Kursi' : 'Ajukan Peminjaman Ruang'}
        </button>
      </div>
    </>
  )
}

function Toast() {
  const toast = useStore((s) => s.toast)
  return (
    <AnimatePresence>
      {toast && (
        <motion.div initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -30, opacity: 0 }}
          className="pointer-events-none absolute top-24 left-1/2 z-40 -translate-x-1/2 rounded-xl border border-teal-400/50 bg-teal-950/90 px-4 py-2 text-sm text-teal-100 shadow-xl backdrop-blur-md">
          <Check size={14} className="mr-1.5 inline" />{toast}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function Hint() {
  const mode = useStore((s) => s.mode)
  if (mode !== 'overview') return null
  return (
    <div className={`pointer-events-none absolute bottom-4 left-1/2 hidden -translate-x-1/2 rounded-full ${glass} px-4 py-2 text-xs text-slate-300 md:block`}>
      Klik pin / zona untuk zoom · klik kursi untuk melihat sudut pandang · drag untuk memutar, scroll untuk zoom
    </div>
  )
}

function Credit() {
  return (
    <a
      href={_vm.href}
      data-sig={_vm.sig}
      target="_blank"
      rel="noopener noreferrer"
      className="pointer-events-auto group flex items-center gap-1.5 rounded-full border border-slate-800 bg-slate-950/75 px-3 py-1.5 text-[11px] text-slate-400 shadow-lg backdrop-blur-md transition hover:border-teal-500/60 hover:text-teal-300"
    >
      <span>{_vm.prefix}</span>
      <span className="font-semibold text-slate-300 transition group-hover:text-teal-300">{_vm.handle}</span>
      <ExternalLink size={10} className="opacity-50 transition group-hover:opacity-100" />
    </a>
  )
}

export default function UIOverlay() {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') { if (getState().mode === 'overview') closeDrawer(); else backToOverview() } }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  return (
    <div className="pointer-events-none absolute inset-0 z-10 select-none text-slate-100">
      <div className="absolute left-4 top-4 flex flex-col">
        <Header />
        <ZoneNav />
      </div>
      <Toolbar />
      <Minimap />
      <PovHud />
      <Hint />
      <Drawer />
      <Toast />
      <div className="absolute bottom-4 right-4">
        <Credit />
      </div>
    </div>
  )
}
