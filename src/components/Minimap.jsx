import { useEffect, useRef } from 'react'
import { camInfo, useStore } from '../store'
import { ZONES, HALL_SPLIT_X } from '../data/venue'

const STATUS_FILL = { available: '#14b8a6', booked: '#6b7280', selected: '#f59e0b' }

const R = (id) => ZONES[id].rect

// Mini-map radar 2D: denah + posisi & arah pandang kamera real-time
export default function Minimap() {
  const hallOpen = useStore((s) => s.hallOpen)
  const focus = useStore((s) => s.focusZone)
  const mode = useStore((s) => s.mode)
  const arrow = useRef()
  const ring = useRef()

  useEffect(() => {
    let raf
    const loop = () => {
      const x = Math.max(-39, Math.min(27, camInfo.x))
      const z = Math.max(-13, Math.min(17, camInfo.z))
      const a = (Math.atan2(camInfo.dx, -camInfo.dz) * 180) / Math.PI
      arrow.current?.setAttribute('transform', `translate(${x.toFixed(2)} ${z.toFixed(2)}) rotate(${a.toFixed(1)})`)
      ring.current?.setAttribute('transform', `translate(${x.toFixed(2)} ${z.toFixed(2)})`)
      raf = requestAnimationFrame(loop)
    }
    loop()
    return () => cancelAnimationFrame(raf)
  }, [])

  const rect = (id, fill = '#0f766e', extra = {}) => {
    const r = R(id)
    const on = focus === id
    return (
      <rect key={id} x={r.x0} y={r.z0} width={r.x1 - r.x0} height={r.z1 - r.z0}
        fill={on ? '#f59e0b' : fill} fillOpacity={on ? 0.45 : 0.35} stroke={on ? '#fbbf24' : '#5eead4'} strokeOpacity={0.7} strokeWidth={0.25} {...extra} />
    )
  }
  const label = (x, z, t, size = 1.6) => (
    <text key={t + x} x={x} y={z} fontSize={size} fill="#cbd5e1" textAnchor="middle" style={{ fontFamily: 'ui-sans-serif,system-ui' }}>{t}</text>
  )

  return (
    <div className="pointer-events-auto absolute bottom-4 left-4 w-[300px] rounded-xl border border-slate-800 bg-slate-950/80 p-2 backdrop-blur-md">
      <div className="mb-1 flex items-center justify-between px-1 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
        <span>Mini-Map Radar</span>
        <span className="text-teal-300">{mode === 'pov' ? 'POV' : mode === 'zone' ? 'ZOOM' : 'OVERVIEW'}</span>
      </div>
      <svg viewBox="-40 -14 68 32" className="w-full rounded-lg bg-slate-900/80">
        <defs>
          <radialGradient id="cone" cx="0.5" cy="1" r="1">
            <stop offset="0" stopColor="#5eead4" stopOpacity="0.9" />
            <stop offset="1" stopColor="#5eead4" stopOpacity="0" />
          </radialGradient>
        </defs>
        {hallOpen ? rect('fullHall') : ['hall1', 'hall2', 'hall3'].map((h) => rect(h))}
        {!hallOpen && HALL_SPLIT_X.map((x) => <line key={x} x1={x} x2={x} y1={-12} y2={12} stroke="#f8fafc" strokeWidth={0.35} />)}
        {rect('prefunction', '#334155')}
        {/* Sayap Kiri — polygon CAD A(-20,-12) B(-24,-12) C(-35,-1) D(-27,7) E(-24,12) F(-20,12) */}
        <polygon points="-20,-12 -24,-12 -35,-1 -27,7 -24,12 -20,12"
          fill="#0f766e" fillOpacity={0.15} stroke="#5eead4" strokeOpacity={0.7} strokeWidth={0.3} />
        {/* Restrooms (sepanjang dinding BC) */}
        <polygon points="-24,-12 -33,-4 -23.5,-4 -23.5,-9"
          fill={focus === 'restrooms' ? '#f59e0b' : '#334155'}
          fillOpacity={focus === 'restrooms' ? 0.45 : 0.35}
          stroke="#5eead4" strokeOpacity={0.5} strokeWidth={0.25} />
        {label(-28, -7, 'RESTROOMS', 0.95)}
        {/* West Foyer & Lounge (area sudut lancip D) */}
        <polygon points="-33,-4 -35,-1 -27,7 -23.5,7 -23.5,-4"
          fill={focus === 'foyer' ? '#f59e0b' : '#0f766e'}
          fillOpacity={focus === 'foyer' ? 0.45 : 0.35}
          stroke="#5eead4" strokeOpacity={0.6} strokeWidth={0.25} />
        {label(-28, 3, 'WEST FOYER', 0.9)}
        {label(-28, 4.3, '& LOUNGE', 0.8)}
        {/* West Entrance landing di luar DE */}
        <polygon points="-27,7 -24,12 -26,15 -30,9"
          fill={focus === 'entrance' ? '#f59e0b' : '#1e293b'}
          fillOpacity={0.55} stroke="#fbbf24" strokeOpacity={0.6} strokeWidth={0.3} />
        {label(-28, 11, 'WEST ENTRANCE', 0.85)}
        {/* Prep / Support Rooms (deretan 3 ruang di x=-23.5..-20) */}
        <rect x={-23.5} y={-9} width={3.5} height={15}
          fill={focus === 'prepRooms' ? '#f59e0b' : '#0f766e'}
          fillOpacity={focus === 'prepRooms' ? 0.45 : 0.35}
          stroke="#5eead4" strokeOpacity={0.6} strokeWidth={0.25} />
        {[-4, 1].map((z) => <line key={z} x1={-23.5} x2={-20} y1={z} y2={z} stroke="#f8fafc" strokeOpacity={0.5} strokeWidth={0.2} />)}
        {label(-21.75, -1.5, 'PREP /', 0.75)}
        {label(-21.75, -0.3, 'SUPPORT', 0.75)}
        {label(0, 0.5, hallOpen ? 'GRAND HALL' : '', 2)}
        {!hallOpen && [-13.3, 0, 13.3].map((x, i) => label(x, 0.5, `HALL ${i + 1}`, 1.8))}
        {label(-6, 14.6, 'PREFUNCTION / GATE 1-6', 1.2)}
        {/* Booth operator per Hall di belakang-tengah, menghadap panggung (utara) */}
        {[-13.33, 0, 13.33].map((x) => (
          <rect key={x} x={x - 2} y={9.6} width={4} height={2.3} fill="#1b8f8f" fillOpacity={0.55} stroke="#5eead4" strokeOpacity={0.6} strokeWidth={0.25} />
        ))}
        {label(0, 8.9, 'R. OPERATOR', 0.9)}
        <rect x={20} y={-12} width={6} height={24} fill="#334155" fillOpacity={0.35} stroke="#5eead4" strokeOpacity={0.5} strokeWidth={0.25} />
        {label(23, 0, 'STORAGE ROOM', 0.9)}
        <g ref={ring}><circle r={1.3} fill="#5eead4" opacity={0.25} /></g>
        <g ref={arrow}>
          <polygon points="0,0 -5.5,-11 5.5,-11" fill="url(#cone)" />
          <circle r={0.9} fill="#f8fafc" stroke="#0d9488" strokeWidth={0.4} />
        </g>
      </svg>
      <div className="mt-1 flex gap-3 px-1 text-[9px] text-slate-400">
        {Object.entries({ Tersedia: STATUS_FILL.available, Terbooking: STATUS_FILL.booked, Dipilih: STATUS_FILL.selected }).map(([k, c]) => (
          <span key={k} className="flex items-center gap-1"><i className="inline-block h-1.5 w-1.5 rounded-full" style={{ background: c }} />{k}</span>
        ))}
      </div>
    </div>
  )
}
