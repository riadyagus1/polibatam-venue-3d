import { useEffect, useRef } from 'react'
import { camInfo, useStore } from '../store'
import { ZONES, HALL_SPLIT_X } from '../data/venue'

const STATUS_FILL = { available: '#14b8a6', booked: '#6b7280', selected: '#f59e0b' }

const R = (id) => ZONES[id].rect

// Mini-map radar 2D: denah + posisi & arah pandang kamera real-time
export default function Minimap() {
  const hallOpen = useStore((s) => s.hallOpen)
  const meetingCombined = useStore((s) => s.meetingCombined)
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
        {/* Sayap Kiri — dinding luar kiri VERTIKAL, diagonal hanya pojok kiri atas */}
        <polygon points="-20,-12 -26,-12 -34,-6 -34,12 -20,12"
          fill="#0f766e" fillOpacity={0.15} stroke="#5eead4" strokeOpacity={0.7} strokeWidth={0.3} />
        {/* Interactive Lounge — kolom kiri (x=-34..-24, z=-6..12) */}
        <rect x={-34} y={-6} width={10} height={18}
          fill={focus === 'interactiveArea' ? '#f59e0b' : '#0f766e'}
          fillOpacity={focus === 'interactiveArea' ? 0.45 : 0.35}
          stroke="#5eead4" strokeOpacity={0.6} strokeWidth={0.25} />
        {label(-29, 2.5, 'INTERACTIVE', 0.8)}
        {label(-29, 3.6, 'LOUNGE', 0.8)}
        {/* Kolom kanan: garis pemisah vertikal x=-24 */}
        <line x1={-24} x2={-24} y1={-12} y2={12} stroke="#f8fafc" strokeOpacity={0.5} strokeWidth={0.25} />
        {/* Toilet Umum (x=-24..-20, z=-12..-6) */}
        <rect x={-24} y={-12} width={4} height={6}
          fill={focus === 'toiletUmum' ? '#f59e0b' : '#334155'}
          fillOpacity={focus === 'toiletUmum' ? 0.45 : 0.35}
          stroke="#5eead4" strokeOpacity={0.5} strokeWidth={0.25} />
        {label(-22, -9.2, 'TOILET', 0.85)}
        {/* VIP Lounge & Music (x=-24..-20, z=-6..0) */}
        <rect x={-24} y={-6} width={4} height={6}
          fill={focus === 'vipLounge' ? '#f59e0b' : '#0f766e'}
          fillOpacity={focus === 'vipLounge' ? 0.45 : 0.35}
          stroke="#5eead4" strokeOpacity={0.6} strokeWidth={0.25} />
        {label(-22, -3.2, 'VIP', 0.8)}
        {label(-22, -2.1, 'LOUNGE', 0.8)}
        {/* Meeting Room 1 (x=-24..-20, z=0..5) */}
        <rect x={-24} y={0} width={4} height={5}
          fill={(focus === 'meetingA' || focus === 'meetingAll') ? '#f59e0b' : '#0f766e'}
          fillOpacity={(focus === 'meetingA' || focus === 'meetingAll') ? 0.45 : 0.35}
          stroke="#5eead4" strokeOpacity={0.6} strokeWidth={0.25} />
        {/* Meeting Room 2 (x=-24..-20, z=5..10) */}
        <rect x={-24} y={5} width={4} height={5}
          fill={(focus === 'meetingB' || focus === 'meetingAll') ? '#f59e0b' : '#0f766e'}
          fillOpacity={(focus === 'meetingB' || focus === 'meetingAll') ? 0.45 : 0.35}
          stroke="#5eead4" strokeOpacity={0.6} strokeWidth={0.25} />
        {!meetingCombined && <line x1={-24} x2={-20} y1={5} y2={5} stroke="#f8fafc" strokeOpacity={0.5} strokeWidth={0.2} />}
        {label(-22, 2.5, 'MTG 1', 0.75)}
        {label(-22, 7.5, 'MTG 2', 0.75)}
        {/* Common Coworking (x=-24..-20, z=10..12) */}
        <rect x={-24} y={10} width={4} height={2}
          fill={focus === 'coworking' ? '#f59e0b' : '#334155'}
          fillOpacity={focus === 'coworking' ? 0.45 : 0.35}
          stroke="#5eead4" strokeOpacity={0.5} strokeWidth={0.25} />
        {label(-22, 11.1, 'COWRK', 0.75)}
        {label(0, 0.5, hallOpen ? 'GRAND HALL' : '', 2)}
        {!hallOpen && [-13.3, 0, 13.3].map((x, i) => label(x, 0.5, `HALL ${i + 1}`, 1.8))}
        {label(-6, 14.6, 'PREFUNCTION / GATE 1-6', 1.2)}
        {/* Booth operator per Hall — highlight aktif per zona */}
        {[['operator-hall-1', -13.33], ['operator-hall-2', 0], ['operator-hall-3', 13.33]].map(([id, x], i) => (
          <g key={id}>
            <rect x={x - 2} y={9.6} width={4} height={2.3}
              fill={focus === id ? '#f59e0b' : '#1b8f8f'}
              fillOpacity={focus === id ? 0.6 : 0.5}
              stroke={focus === id ? '#fbbf24' : '#5eead4'}
              strokeOpacity={0.7} strokeWidth={0.25} />
            {label(x, 11.3, `OPS ${i + 1}`, 0.85)}
          </g>
        ))}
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
