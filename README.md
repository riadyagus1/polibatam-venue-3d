# Polibatam Auditorium — 3D Interactive Venue & Seat Viewer

Aplikasi visualisasi interaktif berbasis **WebGL** untuk eksplorasi tata letak, kapasitas kursi, konfigurasi partisi ruangan, sudut pandang 360° (*First-Person POV*), dan simulasi peminjaman ruang **Lantai 2 Politeknik Negeri Batam**.

---

## Fitur Utama

### Bird's-Eye 3D Overview
Tampilan isometrik seluruh zona ruangan Lantai 2:
- Hall 1, Hall 2, Hall 3 (Main Auditorium)
- VIP Sofa Row
- R. Operator Hall 1, 2 & 3 (kaca *one-way*)
- Corridor (Gate 1–5)
- Interactive Lounge
- VIP Lounge & Music Studio
- Meeting Room 1 & 2
- Common Coworking Space
- Toilet & Storage Room

### Dynamic Movable Partition
Simulasi buka/tutup partisi lipat kedap suara secara real-time:
- **Main Auditorium:** mode *Grand Auditorium* (partisi terbuka, seluruh Hall 1–3 menyatu) vs *Split Hall* (3 ruang terpisah)
- **Meeting Room:** mode *Combined* (1 ruang besar) vs *Split* (2 ruang kecil)

### Interactive Seat Selection & 360° POV
- Pemilihan kursi konferensi individual menggunakan `InstancedMesh` (ratusan kursi dengan performa tinggi)
- Mode *First-Person View From Seat* — kamera ditempatkan tepat di posisi mata duduk dan dapat dirotasi 360° secara bebas
- POV dari jendela *Ruang Operator* menghadap langsung ke panggung dan videotron

### Real-Time Mini-Map Radar
- Radar arah pandang kamera secara real-time dengan indikator posisi & sudut pandang
- Highlight zona aktif pada denah 2D

### Booking Drawer & Zone Info Panel
- Panel detail fasilitas per zona: kapasitas, jenis audio/visual, status partisi
- Simulasi reservasi ruangan dan kursi dengan form input (nama acara, tanggal, unit pengaju)

---

## Tech Stack

| Layer | Library |
|---|---|
| UI Framework | React 19 |
| Build Tool | Vite |
| 3D Renderer | Three.js + React Three Fiber (`@react-three/fiber`) |
| 3D Helpers | Drei (`@react-three/drei`) |
| Styling | Tailwind CSS v4 |
| Icons | Lucide React |
| Animation | Framer Motion |

---

## Struktur Proyek

```
src/
├── assets/            # Logo, gambar statis
├── components/
│   ├── Scene3D.jsx         # Canvas WebGL utama & lighting
│   ├── ConventionHall.jsx  # Model 3D Main Auditorium (lantai, dinding, kursi, booth)
│   ├── SurroundingRooms.jsx# Model 3D ruang-ruang pendukung
│   ├── ZoneLayer.jsx       # Floating pin 3D, hover tooltip, zona overlay
│   ├── CameraController.jsx# Animasi kamera, transisi POV ↔ overview
│   ├── UIOverlay.jsx       # Seluruh UI: header, sidebar zona, toolbar, booking drawer
│   └── Minimap.jsx         # Mini-map radar 2D real-time
├── data/
│   └── venue.js            # Data zona, kursi, kamera, kapasitas, fasilitas
├── utils/
│   └── textures.js         # Tekstur kanvas procedural (marmer, karpet, kaca, label)
└── store.js                # State global (Zustand): mode, zona aktif, booking, kamera
```

---

## Installation & Local Development

```bash
# 1. Clone repository
git clone https://github.com/your-username/polibatam-venue-3d.git
cd polibatam-venue-3d

# 2. Install dependencies
npm install --legacy-peer-deps

# 3. Jalankan dev server
npm run dev
```

Buka `http://localhost:5173` di browser.

> **Catatan:** Gunakan `--legacy-peer-deps` karena React Three Fiber dan Drei membutuhkan resolusi peer dependency yang lebih longgar.

---

## Credit

Created by [@riadyagus1](https://www.instagram.com/riadyagus1)
