// Data & konstanta venue Polibatam Auditorium Lt.2 (satuan meter)
// Denah mengikuti "NEW LAYOUT PLAN LT 2" (PDF): Hall 40 x 24 m dengan 3 panggung di sisi dinding panjang,
// koridor Prefunction (Gate 1-5) di sisi dinding panjang lainnya, dan ruang-ruang pendukung
// (Coworking, Meeting, VIP Lounge, Interactive Lounge, Toilet) di ujung (grid 14) hall.
export const EYE = 1.2
export const HALL = { x0: -20, x1: 20, z0: -12, z1: 12, h: 6 }
export const HALL_SPLIT_X = [-20 / 3, 20 / 3]
export const HALL_CX = [-40 / 3, 0, 40 / 3]
export const STAGE_FRONT_Z = -9.4
// Panggung tengah lebih besar (5 modul), Hall 1 & 3 lebih kecil (3 modul) — sesuai denah.
export const STAGE_W = [7.2, 10.8, 7.2]
export const VIDEOTRON_W = [5.6, 8.6, 5.6]
// Posisi x untuk 6 Gate kayu ukir di dinding selatan Hall: 2 gate per Hall yang mengapit ruang operator.
// Setiap Hall dibagi 3 strip: gate_kiri | ruang_operator_tengah | gate_kanan (lebar strip = 40/9 m).
export const GATES = HALL_CX.flatMap((cx) => [cx - 40 / 9, cx + 40 / 9])
// Pilaster marmer dekoratif di koridor Prefunction (sudut hall + garis partisi, menjauh dari gate & lattice).
export const PILASTERS = [-19, -6.67, 6.67, 19]
// Panel kisi kayu antar-Gate (kedua sisi dinding selatan).
export const LATTICE = [-13.33, 0, 13.33]
// Pilar marmer besar di sisi dalam Hall pada garis partisi.
export const PILLARS = [-20 / 3, 20 / 3]

export const COLORS = {
  tosca: '#2bb5b0',
  toscaDark: '#1b8f8f',
  mustard: '#e0a43a',
  gray: '#4b5563',
  wood: '#8a5733',
  cream: '#e9dfc7',
  available: '#14b8a6',
  booked: '#6b7280',
  selected: '#f59e0b',
}

const ROW_LABELS = 'ABCDEFGHIJKLMNOPQ'

function hash01(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return (h >>> 0) / 4294967296
}

export const CHAIR_SEATS = []
export const SOFA_SEATS = []
export const SEAT_BY_ID = {}
export const BASE_BOOKED = new Set()
export const SOFA_TABLES = []

// Blok kursi (jumlah kursi per baris per blok) mengikuti strip pada denah:
// Hall 1 & 3 = 3 blok, Hall 2 (tengah, panggung lebih besar) = 4 blok.
const HALL_BLOCKS = [[5, 6, 5], [4, 5, 5, 4], [5, 6, 5]]
const HALL_AISLES = [1.2, 1.0, 1.2]
const PITCH = 0.53
const ROWS = 17

HALL_CX.forEach((cx, hi) => {
  const hall = hi + 1
  const blocks = HALL_BLOCKS[hi]
  const aisle = HALL_AISLES[hi]
  const totalW = blocks.reduce((a, b) => a + b, 0) * PITCH + aisle * (blocks.length - 1)
  // Kursi konferensi
  for (let r = 0; r < ROWS; r++) {
    const z = -5.3 + r * 0.9
    let x = cx - totalW / 2
    let num = 1
    blocks.forEach((n, bi) => {
      for (let i = 0; i < n; i++) {
        const id = `H${hall}-${ROW_LABELS[r]}-${String(num).padStart(2, '0')}`
        const seat = {
          id, hall, kind: 'chair', row: ROW_LABELS[r], rowIndex: r, num,
          x: x + (i + 0.5) * PITCH, z, idx: CHAIR_SEATS.length,
          label: `Hall ${hall} - Row ${ROW_LABELS[r]}, Seat ${String(num).padStart(2, '0')}`,
        }
        CHAIR_SEATS.push(seat)
        SEAT_BY_ID[id] = seat
        if (hash01(id) < 0.16) BASE_BOOKED.add(id)
        num++
      }
      x += n * PITCH + aisle
    })
  }
  // Sofa VIP baris terdepan (+ meja kayu)
  const sx = hi === 1 ? [-4.4, -3.2, -0.6, 0.6, 3.2, 4.4] : [-2.5, -1.3, 1.3, 2.5]
  const tx = hi === 1 ? [-3.8, 0, 3.8] : [-1.9, 1.9]
  sx.forEach((dx, i) => {
    const id = `H${hall}-VIP-A-${String(i + 1).padStart(2, '0')}`
    const seat = {
      id, hall, kind: 'sofa', row: 'VIP A', rowIndex: -1, num: i + 1,
      x: cx + dx, z: -6.8, idx: SOFA_SEATS.length,
      label: `Hall ${hall} - VIP Sofa Row A, Seat ${String(i + 1).padStart(2, '0')}`,
    }
    SOFA_SEATS.push(seat)
    SEAT_BY_ID[id] = seat
    if (hash01(id) < 0.18) BASE_BOOKED.add(id)
  })
  tx.forEach((dx) => SOFA_TABLES.push([cx + dx, -7.9]))
})

export const ALL_SEATS = [...CHAIR_SEATS, ...SOFA_SEATS]

export function hallSeatCount(hall) {
  return ALL_SEATS.filter((s) => s.hall === hall).length
}

export function neighborSeat(seat, dir) {
  const same = ALL_SEATS.filter((s) => s.hall === seat.hall)
  if (dir === 'left' || dir === 'right') {
    const row = same.filter((s) => Math.abs(s.z - seat.z) < 0.05).sort((a, b) => a.x - b.x)
    const i = row.findIndex((s) => s.id === seat.id)
    return row[i + (dir === 'right' ? 1 : -1)] || null
  }
  const cand = same.filter((s) => (dir === 'front' ? s.z < seat.z - 0.2 : s.z > seat.z + 0.2))
  if (!cand.length) return null
  const zc = dir === 'front' ? Math.max(...cand.map((s) => s.z)) : Math.min(...cand.map((s) => s.z))
  return cand
    .filter((s) => Math.abs(s.z - zc) < 0.05)
    .sort((a, b) => Math.abs(a.x - seat.x) - Math.abs(b.x - seat.x))[0]
}

const yawTo = (from, to) => Math.atan2(-(to[0] - from[0]), -(to[1] - from[1]))
const povAt = (x, z, lx, lz) => ({ pos: [x, EYE, z], yaw: yawTo([x, z], [lx, lz]) })
const view = (cx, cz, h, d, tz = cz) => ({ pos: [cx, h, cz + d], target: [cx, 0, tz] })

const hallZone = (n) => {
  const cx = HALL_CX[n - 1]
  const x0 = n === 1 ? -20 : HALL_SPLIT_X[n - 2]
  const x1 = n === 3 ? 20 : HALL_SPLIT_X[n - 1]
  const vt = VIDEOTRON_W[n - 1]
  return {
    id: `hall${n}`, name: `Hall ${n}`, short: `Hall ${n}`, kind: 'hall', hall: n,
    rect: { x0, x1, z0: -12, z1: 12 }, pin: [cx, 7, 0], bookable: true,
    capacity: hallSeatCount(n), cam: view(cx, 0, 17, 21, 0), pov: povAt(cx, 10.5, cx, -10),
    desc: 'Ruang konvensi modular dengan panggung berkarpet biru, videotron LED, dan dinding peredam suara (WPC, wallpaper, padded).',
    facilities: ['Panggung modular + podium', `Videotron LED ${vt} m`, 'Sound system & speaker panggung', 'Movable partition kedap suara', 'Lantai vinyl motif marmer', 'Lampu cove tosca + downlight'],
  }
}

export const ZONES = {
  hall1: { ...hallZone(1), pin: [-13.33, 7, 0] },
  hall2: hallZone(2),
  hall3: hallZone(3),
  fullHall: {
    id: 'fullHall', name: 'Full Auditorium', short: 'Grand Hall', kind: 'hall', hall: 0,
    rect: { x0: -20, x1: 20, z0: -12, z1: 12 }, pin: [0, 7, 2], bookable: true,
    capacity: ALL_SEATS.length, cam: { pos: [0, 30, 33], target: [0, 0, 0] }, pov: povAt(0, 10.5, 0, -10),
    desc: 'Mode Grand Hall: seluruh partisi lipat dibuka sehingga Hall 1, 2, dan 3 menyatu menjadi satu ruang konvensi 40 × 24 m dengan tiga videotron.',
    facilities: ['3 panggung modular + 3 videotron', 'Partisi terbuka (Grand Hall)', 'Burung Garuda & foto Presiden/Wapres', 'Sound system terintegrasi', '3 Ruang Operator (one-way glass)', '6 pintu akses (Gate 1–6, 2 per Hall)'],
  },
  vipSofa: {
    id: 'vipSofa', name: 'VIP Sofa Row A (Hall 2)', short: 'VIP Sofa', kind: 'sofa',
    rect: { x0: -6, x1: 6, z0: -8.9, z1: -6.2 }, pin: [0, 2.8, -7.2], bookable: false,
    capacity: 6, cam: { pos: [0, 7, 3], target: [0, 0, -6.5] }, pov: povAt(0, -6.5, 0, -10.5),
    desc: 'Deretan sofa abu-abu dengan meja kayu di baris terdepan, menghadap langsung ke panggung.',
    facilities: ['Armchair abu-abu + bantal tosca', 'Meja kopi rangka hitam + top kayu', 'Jarak ke panggung ± 3 m'],
  },
  prefunction: {
    id: 'prefunction', name: 'Corridor', short: 'Corridor', kind: 'room',
    rect: { x0: -38, x1: 26, z0: 12, z1: 16 }, pin: [-4, 3.2, 14], bookable: true,
    capacity: 150, cam: { pos: [-6, 28, 42], target: [-6, 0, 12] }, pov: povAt(-19, 14, 10, 14),
    desc: 'Koridor panjang di sisi Hall dengan pintu kayu ukir Gate 1–5, panel kisi kayu & marmer, backdrop photo booth, dan pouf seating.',
    facilities: ['Pintu kayu ukir Gate 1–5', 'Panel kisi kayu & marmer', 'Backdrop photo booth Polibatam', 'Pouf seating tosca/mustard/abu', 'Lantai vinyl marmer hijau-krem', 'Signage & lighting strip'],
  },
  toiletUmum: {
    id: 'toiletUmum', name: 'Toilet', short: 'Toilet', kind: 'room',
    rect: { x0: -24, x1: -20, z0: -12, z1: -6 }, pin: [-22, 3.4, -9], bookable: false,
    capacity: 0, cam: view(-22, -9, 12, 7), pov: povAt(-22, -8, -22, -12),
    desc: 'Area toilet umum di pojok kanan atas sayap kiri (kolom kanan), dengan 4 bilik WC, meja wastafel panjang, dan cermin dinding.',
    facilities: ['4 bilik WC dengan sekat', 'Meja wastafel panjang', 'Cermin dinding'],
  },
  vipLounge: {
    id: 'vipLounge', name: 'VIP Lounge & Music Studio', short: 'VIP Lounge & Music', kind: 'room',
    rect: { x0: -24, x1: -20, z0: -6, z1: 0 }, pin: [-22, 3.4, -3], bookable: true,
    capacity: 12, cam: view(-22, -3, 14, 9), pov: povAt(-23, -3, -20, -6),
    desc: 'Ruang multifungsi (kolom kanan, di bawah Toilet): Area VIP Lounge dengan sofa tosca dan armchair mustard, serta Music Studio dengan keyboard dan gitar.',
    facilities: ['Sofa 3-seater tosca', '2 armchair mustard', 'Meja bundar lounge', 'Keyboard & drum stand', 'Gitar elektrik'],
  },
  interactiveArea: {
    id: 'interactiveArea', name: 'Interactive Lounge', short: 'Interactive Lounge', kind: 'room',
    rect: { x0: -34, x1: -24, z0: -6, z1: 12 }, pin: [-29, 3.4, 3], bookable: true,
    capacity: 40, cam: view(-29, 3, 18, 14), pov: povAt(-29, 4, -25, 2),
    desc: 'Area lounge interaktif di kolom kiri (menempel dinding vertikal luar dengan 2 pasang pintu dari Lobby/Void). Plafon oval, 2 meja bundar dengan pouf warna-warni, Interactive TV.',
    facilities: ['Plafon oval drop ceiling dengan lampu', '2 meja bundar + pouf tosca/mustard', 'Interactive TV berdiri', '2 pasang pintu ganda dari Lobby Void', 'Tanaman hias sudut'],
  },
  meetingA: {
    id: 'meetingA', name: 'Meeting Room 1', short: 'Meeting Rm 1', kind: 'room',
    rect: { x0: -24, x1: -20, z0: 0, z1: 5 }, pin: [-22, 3.4, 2.5], bookable: true,
    capacity: 10, cam: view(-22, 2.5, 12, 8), pov: povAt(-23, 2.5, -20, 2.5),
    desc: 'Ruang rapat modular pertama (kolom kanan). Meja U-shape, kursi konferensi, layar TV presentasi. Dapat digabung dengan Meeting Room 2 melalui partisi lipat.',
    facilities: ['Meja rapat U-shape putih', 'Kursi konferensi berpita tosca', 'Layar TV presentasi', 'Partisi lipat ke Meeting Room 2'],
  },
  meetingB: {
    id: 'meetingB', name: 'Meeting Room 2', short: 'Meeting Rm 2', kind: 'room',
    rect: { x0: -24, x1: -20, z0: 5, z1: 10 }, pin: [-22, 3.4, 7.5], bookable: true,
    capacity: 10, cam: view(-22, 7.5, 12, 8), pov: povAt(-23, 7.5, -20, 7.5),
    desc: 'Ruang rapat modular kedua (kolom kanan). Meja U-shape, kursi konferensi, layar TV presentasi. Dapat digabung dengan Meeting Room 1 melalui partisi lipat.',
    facilities: ['Meja rapat U-shape putih', 'Kursi konferensi berpita tosca', 'Layar TV presentasi', 'Partisi lipat ke Meeting Room 1'],
  },
  meetingAll: {
    id: 'meetingAll', name: 'Meeting Room 1 & 2', short: 'Meeting Rooms', kind: 'room',
    rect: { x0: -24, x1: -20, z0: 0, z1: 10 }, pin: [-22, 3.4, 5], bookable: true,
    capacity: 20, cam: view(-22, 5, 14, 10), pov: povAt(-23, 5, -20, 5),
    desc: '2 ruang rapat modular (kolom kanan, di bawah VIP Lounge) yang dipisahkan partisi lipat. Meja U-shape, kursi konferensi, layar TV presentasi.',
    facilities: ['Meja rapat U-shape putih', 'Kursi konferensi berpita tosca', 'Layar TV presentasi', 'Partisi lipat (movable partition)'],
  },
  coworking: {
    id: 'coworking', name: 'Common Coworking Space', short: 'Coworking', kind: 'room',
    rect: { x0: -24, x1: -20, z0: 10, z1: 12 }, pin: [-22, 3.4, 11], bookable: true,
    capacity: 6, cam: view(-22, 11, 11, 7), pov: povAt(-23, 11, -20, 11),
    desc: 'Ruang kerja bersama (pojok kanan bawah sayap kiri), berisi meja L-shape dengan laptop dan kursi kerja.',
    facilities: ['Meja kerja L-shape', '3–4 kursi kerja', 'Laptop workstation'],
  },
  'operator-hall-1': {
    id: 'operator-hall-1', name: 'R. Operator Hall 1', short: 'Ops Hall 1', kind: 'room',
    rect: { x0: -15.33, x1: -11.33, z0: 9.6, z1: 11.9 }, pin: [-13.33, 3.4, 10.7], bookable: false,
    capacity: 3, cam: { pos: [-13.33, 10, 24], target: [-13.33, 1.5, 10.7] }, pov: povAt(-13.33, 10.4, -13.33, -10),
    desc: 'Booth operator Hall 1 di belakang-tengah, menghadap panggung Hall 1 lewat kaca one-way. Kontrol audio, videotron LED, dan sistem pencahayaan Hall 1.',
    facilities: ['Kaca one-way menghadap panggung Hall 1', 'Mixer audio & kontrol videotron Hall 1', 'Konsol 3 monitor + lampu indikator', 'Kontrol lighting & sound system Hall 1'],
  },
  'operator-hall-2': {
    id: 'operator-hall-2', name: 'R. Operator Hall 2', short: 'Ops Hall 2', kind: 'room',
    rect: { x0: -2, x1: 2, z0: 9.6, z1: 11.9 }, pin: [0, 3.4, 10.7], bookable: false,
    capacity: 3, cam: { pos: [0, 10, 24], target: [0, 1.5, 10.7] }, pov: povAt(0, 10.4, 0, -10),
    desc: 'Booth operator Hall 2 di belakang-tengah, menghadap panggung Hall 2 lewat kaca one-way. Kontrol audio, videotron LED, dan sistem pencahayaan Hall 2.',
    facilities: ['Kaca one-way menghadap panggung Hall 2', 'Mixer audio & kontrol videotron Hall 2', 'Konsol 3 monitor + lampu indikator', 'Kontrol lighting & sound system Hall 2'],
  },
  'operator-hall-3': {
    id: 'operator-hall-3', name: 'R. Operator Hall 3', short: 'Ops Hall 3', kind: 'room',
    rect: { x0: 11.33, x1: 15.33, z0: 9.6, z1: 11.9 }, pin: [13.33, 3.4, 10.7], bookable: false,
    capacity: 3, cam: { pos: [13.33, 10, 24], target: [13.33, 1.5, 10.7] }, pov: povAt(13.33, 10.4, 13.33, -10),
    desc: 'Booth operator Hall 3 di belakang-tengah, menghadap panggung Hall 3 lewat kaca one-way. Kontrol audio, videotron LED, dan sistem pencahayaan Hall 3.',
    facilities: ['Kaca one-way menghadap panggung Hall 3', 'Mixer audio & kontrol videotron Hall 3', 'Konsol 3 monitor + lampu indikator', 'Kontrol lighting & sound system Hall 3'],
  },
}

export const OVERVIEW_CAM = { pos: [-6, 46, 50], target: [-6, 0, 3] }

export const UNITS = [
  'Teknik Informatika', 'Teknik Elektro', 'Teknik Mesin', 'Manajemen Bisnis',
  'BEM / Organisasi Mahasiswa', 'UPT / Unit Kerja', 'Eksternal / Umum',
]

export function activeZoneIds(hallOpen, meetingCombined = true) {
  return [
    'hall1', 'hall2', 'hall3',
    'vipSofa', 'prefunction',
    'toiletUmum', 'vipLounge', 'interactiveArea',
    ...(meetingCombined ? ['meetingAll'] : ['meetingA', 'meetingB']),
    'coworking', 'operator-hall-1', 'operator-hall-2', 'operator-hall-3',
  ]
}
