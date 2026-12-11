// Data & konstanta venue Polibatam Convention & Gallery Lt.2 (satuan meter)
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
    rect: { x0, x1, z0: -12, z1: 12 }, pin: [cx, 5, 2], bookable: true,
    capacity: hallSeatCount(n), cam: view(cx, 0, 17, 21, 0), pov: povAt(cx, 10.5, cx, -10),
    desc: 'Ruang konvensi modular dengan panggung berkarpet biru, videotron LED, dan dinding peredam suara (WPC, wallpaper, padded).',
    facilities: ['Panggung modular + podium', `Videotron LED ${vt} m`, 'Sound system & speaker panggung', 'Movable partition kedap suara', 'Lantai vinyl motif marmer', 'Lampu cove tosca + downlight'],
  }
}

export const ZONES = {
  hall1: hallZone(1),
  hall2: hallZone(2),
  hall3: hallZone(3),
  fullHall: {
    id: 'fullHall', name: 'Full Convention Hall', short: 'Grand Hall', kind: 'hall', hall: 0,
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
    id: 'prefunction', name: 'Prefunction Area & Gallery', short: 'Prefunction Area', kind: 'room',
    rect: { x0: -38, x1: 26, z0: 12, z1: 16 }, pin: [-4, 3.2, 14], bookable: true,
    capacity: 150, cam: { pos: [-6, 28, 42], target: [-6, 0, 12] }, pov: povAt(-19, 14, 10, 14),
    desc: 'Koridor panjang di sisi Hall dengan pintu kayu ukir Gate 1–5, panel kisi kayu & marmer, backdrop photo booth, dan pouf seating.',
    facilities: ['Pintu kayu ukir Gate 1–5', 'Panel kisi kayu & marmer', 'Backdrop photo booth Polibatam', 'Pouf seating tosca/mustard/abu', 'Lantai vinyl marmer hijau-krem', 'Signage & lighting strip'],
  },
  restrooms: {
    id: 'restrooms', name: 'Restrooms', short: 'Restrooms', kind: 'room',
    rect: { x0: -33, x1: -23.5, z0: -12, z1: -4 }, pin: [-28, 3.4, -8], bookable: false,
    capacity: 0, cam: view(-28, -8, 12, 10), pov: povAt(-27, -5, -29, -8),
    desc: 'Deretan bilik toilet dengan sekat dan meja wastafel yang diputar sejajar kemiringan dinding luar barat-laut (BC), mengikuti denah CAD.',
    facilities: ['4 bilik toilet (cubicles) dengan sekat', 'Meja wastafel panjang dengan cermin', 'Mengikuti kemiringan dinding luar NW'],
  },
  foyer: {
    id: 'foyer', name: 'West Foyer & Lounge', short: 'West Foyer & Lounge', kind: 'room',
    rect: { x0: -32, x1: -23.5, z0: -4, z1: 8 }, pin: [-27, 3.4, 3], bookable: true,
    capacity: 20, cam: view(-27.5, 3, 15, 11), pov: povAt(-27, 4, -22, 2),
    desc: 'Area foyer / sitting lounge di sudut lancip sayap kiri. Berisi 2 cluster meja bundar kecil dengan 4 kursi per meja, tanaman hias, dan pouf lounge.',
    facilities: ['2 cluster meja bundar + 4 kursi', 'Pouf lounge tosca & mustard', 'Tanaman hias', 'Dinding partisi miring (sudut lancip D)'],
  },
  entrance: {
    id: 'entrance', name: 'West Entrance', short: 'West Entrance', kind: 'room',
    rect: { x0: -30, x1: -24, z0: 8, z1: 14 }, pin: [-27, 3.4, 11], bookable: false,
    capacity: 0, cam: view(-28, 11, 12, 11), pov: povAt(-27, 10, -24, 12),
    desc: 'Tangga eksterior miring di luar dinding DE menuju foyer, lengkap dengan landing, railing, dan tanaman hias.',
    facilities: ['Landing paving diagonal', '3 step batu menurun', 'Railing poles', 'Tanaman hias flanking entrance'],
  },
  prepRooms: {
    id: 'prepRooms', name: 'Prep / Support Rooms', short: 'Prep / Support', kind: 'room',
    rect: { x0: -23.5, x1: -20, z0: -9, z1: 6 }, pin: [-21.75, 3.4, -2], bookable: true,
    capacity: 24, cam: view(-21.75, -2, 14, 10), pov: povAt(-23, 0, -20, 0),
    desc: '3 ruang kecil penunjang yang menempel langsung pada dinding kiri Hall 1. Berisi deretan meja kecil + kursi untuk prep, briefing, atau support staff.',
    facilities: ['3 ruang Prep (Prep 1 / 2 / 3)', 'Meja kerja kecil + 4 kursi per ruang', 'Akses langsung ke Hall 1', 'Koridor sempit ke pintu gate'],
  },
  ops: {
    id: 'ops', name: 'Ruang Operator (per Hall)', short: 'R. Operator', kind: 'room',
    rect: { x0: -2, x1: 2, z0: 9.6, z1: 11.9 }, pin: [0, 3.4, 10.7], bookable: false,
    capacity: 3, cam: { pos: [0, 10, 24], target: [0, 1.5, 10.7] }, pov: povAt(0, 10.4, 0, -10),
    desc: 'Booth operator di belakang-tengah setiap Hall, menghadap panggung lewat kaca one-way. Setiap Hall (1, 2, 3) memiliki satu booth sendiri untuk kontrol audio, visual, dan lighting.',
    facilities: ['Kaca one-way menghadap panggung', 'Mixer audio & kontrol videotron', '1 booth operator per Hall (3 total)', 'Konsol 3 monitor + lampu indikator'],
  },
}

export const OVERVIEW_CAM = { pos: [-6, 46, 50], target: [-6, 0, 3] }

export const UNITS = [
  'Teknik Informatika', 'Teknik Elektro', 'Teknik Mesin', 'Manajemen Bisnis',
  'BEM / Organisasi Mahasiswa', 'UPT / Unit Kerja', 'Eksternal / Umum',
]

export function activeZoneIds(hallOpen) {
  return [
    ...(hallOpen ? ['fullHall'] : ['hall1', 'hall2', 'hall3']),
    'vipSofa', 'prefunction',
    'restrooms', 'foyer', 'entrance', 'prepRooms',
    'ops',
  ]
}
