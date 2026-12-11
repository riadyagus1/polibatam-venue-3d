import * as THREE from 'three'
import logoUrl from '../assets/polibatam-logo.png'

// Semua tekstur digambar secara procedural di <canvas> (tanpa aset eksternal).
const cache = new Map()

function rng(seed) {
  let a = seed >>> 0
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Logo Polibatam asli (PNG) dimuat sekali; tekstur yang memakainya digambar ulang setelah termuat.
const logoImg = new Image()
let logoReady = false
const redraws = []
logoImg.onload = () => { logoReady = true; redraws.forEach((fn) => fn()) }
logoImg.src = logoUrl

function make(key, w, h, draw, rep, usesLogo = false) {
  const k = key + (rep ? `@${rep[0].toFixed(2)}x${rep[1].toFixed(2)}` : '')
  if (cache.has(k)) return cache.get(k)
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  const g = c.getContext('2d')
  draw(g, w, h)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]) }
  if (usesLogo) {
    redraws.push(() => { g.clearRect(0, 0, w, h); draw(g, w, h); t.needsUpdate = true })
  }
  cache.set(k, t)
  return t
}

function drawMarble(g, w, h, { base, light, dark, vein, seed, tile = true }) {
  const r = rng(seed)
  g.fillStyle = base; g.fillRect(0, 0, w, h)
  for (let i = 0; i < 70; i++) {
    const x = r() * w, y = r() * h, rad = 30 + r() * 130
    const gr = g.createRadialGradient(x, y, 0, x, y, rad)
    gr.addColorStop(0, (r() < 0.5 ? light : dark) + '40')
    gr.addColorStop(1, base + '00')
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2)
  }
  g.lineCap = 'round'
  for (let i = 0; i < 16; i++) {
    let x = r() * w, y = r() * h
    g.beginPath(); g.moveTo(x, y)
    const ang = r() * Math.PI * 2
    for (let s = 0; s < 9; s++) {
      x += Math.cos(ang + (r() - 0.5) * 1.2) * 40
      y += Math.sin(ang + (r() - 0.5) * 1.2) * 40
      g.lineTo(x, y)
    }
    g.strokeStyle = vein + '66'; g.lineWidth = 0.5 + r() * 1.6; g.stroke()
  }
  if (tile) {
    g.strokeStyle = 'rgba(0,0,0,0.22)'; g.lineWidth = 3
    g.strokeRect(0, 0, w, h)
  }
}

export const marbleGreen = (rx = 1, ry = 1) =>
  make('mg', 512, 512, (g, w, h) => drawMarble(g, w, h, { base: '#8ea797', light: '#b6c9bb', dark: '#6c8576', vein: '#e8f0ea', seed: 11 }), [rx, ry])
export const marbleCream = (rx = 1, ry = 1) =>
  make('mc', 512, 512, (g, w, h) => drawMarble(g, w, h, { base: '#e6dbbd', light: '#f6eed7', dark: '#cbbd98', vein: '#ffffff', seed: 23 }), [rx, ry])
export const marbleWhite = (rx = 1, ry = 1) =>
  make('mw', 512, 512, (g, w, h) => drawMarble(g, w, h, { base: '#e9ebee', light: '#ffffff', dark: '#b5bac2', vein: '#7b8594', seed: 5, tile: false }), [rx, ry])

export const fabricWall = (rx = 1, ry = 1) =>
  make('fab', 256, 256, (g, w, h) => {
    const r = rng(3)
    g.fillStyle = '#e9e7e1'; g.fillRect(0, 0, w, h)
    for (let i = 0; i < 1800; i++) {
      g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.35)' : 'rgba(150,140,120,0.16)'
      g.fillRect(r() * w, r() * h, 1 + r() * 6, 1)
      g.fillRect(r() * w, r() * h, 1, 1 + r() * 6)
    }
  }, [rx, ry])

export const wallTan = (rx = 1, ry = 1) =>
  make('tan', 256, 256, (g, w, h) => {
    const r = rng(8)
    g.fillStyle = '#c7b496'; g.fillRect(0, 0, w, h)
    for (let i = 0; i < 1500; i++) {
      g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.2)' : 'rgba(90,70,40,0.15)'
      g.fillRect(r() * w, r() * h, 1 + r() * 5, 1)
      g.fillRect(r() * w, r() * h, 1, 1 + r() * 5)
    }
    g.strokeStyle = 'rgba(90,70,40,0.35)'; g.lineWidth = 2; g.strokeRect(0, 0, w, h)
  }, [rx, ry])

export const slats = (rx = 1, ry = 1) =>
  make('slat', 128, 64, (g, w, h) => {
    for (let x = 0; x < w; x += 8) {
      g.fillStyle = (x / 8) % 2 ? '#d7c6a6' : '#c3ae8a'; g.fillRect(x, 0, 8, h)
      g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(x, 0, 1, h)
      g.fillStyle = 'rgba(60,40,20,0.3)'; g.fillRect(x + 7, 0, 1, h)
    }
  }, [rx, ry])

export const woodPlank = (rx = 1, ry = 1, base = '#9a6a3f') =>
  make('wood' + base, 256, 256, (g, w, h) => {
    const r = rng(41)
    g.fillStyle = base; g.fillRect(0, 0, w, h)
    for (let i = 0; i < 140; i++) {
      g.strokeStyle = r() < 0.5 ? 'rgba(255,230,190,0.12)' : 'rgba(40,20,5,0.18)'
      g.lineWidth = 1 + r() * 2
      const y = r() * h
      g.beginPath(); g.moveTo(0, y)
      g.bezierCurveTo(w * 0.3, y + (r() - 0.5) * 8, w * 0.6, y + (r() - 0.5) * 8, w, y + (r() - 0.5) * 6)
      g.stroke()
    }
  }, [rx, ry])

export const carpetBlue = (rx = 1, ry = 1) =>
  make('carpet', 128, 128, (g, w, h) => {
    const r = rng(77)
    g.fillStyle = '#4f93d9'; g.fillRect(0, 0, w, h)
    for (let i = 0; i < 1500; i++) {
      g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.18)' : 'rgba(10,50,110,0.2)'
      g.fillRect(r() * w, r() * h, 2, 2)
    }
  }, [rx, ry])

export const carvedDoor = () =>
  make('door', 256, 512, (g, w, h) => {
    g.fillStyle = '#8a5230'; g.fillRect(0, 0, w, h)
    const r = rng(5)
    for (let i = 0; i < 120; i++) {
      g.strokeStyle = r() < 0.5 ? 'rgba(255,220,170,0.10)' : 'rgba(30,10,0,0.18)'
      g.lineWidth = 1 + r() * 2
      const x = r() * w; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (r() - 0.5) * 10, h); g.stroke()
    }
    g.strokeStyle = '#3b1f0e'; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12)
    g.lineWidth = 3
    for (const [x, y, ww, hh] of [[26, 28, 92, 190], [138, 28, 92, 190], [26, 240, 92, 240], [138, 240, 92, 240]]) {
      g.fillStyle = 'rgba(255,200,140,0.10)'; g.fillRect(x, y, ww, hh)
      g.strokeStyle = '#3b1f0e'; g.strokeRect(x, y, ww, hh)
      g.strokeStyle = 'rgba(30,10,0,0.55)'; g.lineWidth = 2
      const cx = x + ww / 2, cy = y + hh / 2
      for (let k = 1; k <= 3; k++) {
        g.beginPath(); g.moveTo(cx, cy - k * 22); g.lineTo(cx + k * 16, cy); g.lineTo(cx, cy + k * 22); g.lineTo(cx - k * 16, cy); g.closePath(); g.stroke()
      }
    }
  })

export const tumpalPanel = () =>
  make('tumpal', 128, 512, (g, w, h) => {
    g.fillStyle = '#7d4a2c'; g.fillRect(0, 0, w, h)
    const r = rng(9)
    for (let i = 0; i < 80; i++) { g.fillStyle = 'rgba(255,200,150,0.06)'; g.fillRect(0, r() * h, w, 2) }
    g.strokeStyle = '#f0e4cf'; g.fillStyle = '#f0e4cf'; g.lineWidth = 3
    for (let y = 30; y < h; y += 46) {
      const cx = w / 2
      g.beginPath(); g.moveTo(cx, y - 14); g.lineTo(cx + 9, y); g.lineTo(cx, y + 14); g.lineTo(cx - 9, y); g.closePath(); g.fill()
      g.beginPath(); g.moveTo(cx - 24, y); g.lineTo(cx + 24, y); g.stroke()
      g.beginPath(); g.moveTo(cx, y + 14); g.lineTo(cx, y + 30); g.stroke()
      g.beginPath(); g.arc(cx - 24, y, 3, 0, 7); g.arc(cx + 24, y, 3, 0, 7); g.fill()
    }
    g.strokeStyle = '#3b1f0e'; g.lineWidth = 6; g.strokeRect(0, 0, w, h)
  })

export const lattice = () =>
  make('lattice', 128, 256, (g, w, h) => {
    g.fillStyle = '#7d4a2c'; g.fillRect(0, 0, w, h)
    g.fillStyle = '#2a140a'
    for (let y = 8; y < h - 8; y += 16) for (let x = 8; x < w - 8; x += 16) g.fillRect(x + 2, y + 2, 9, 9)
    g.fillStyle = '#c28a55'
    for (let y = 8; y < h - 8; y += 16) for (let x = 8; x < w - 8; x += 16) g.fillRect(x + 1, y, 11, 1)
  })

export const terrazzo = (rx = 1, ry = 1) =>
  make('terr', 256, 256, (g, w, h) => {
    const r = rng(19)
    g.fillStyle = '#efefec'; g.fillRect(0, 0, w, h)
    const cols = ['#3d4a55', '#c0702a', '#d9b98a', '#6c8f93', '#8a8f94']
    for (let i = 0; i < 160; i++) {
      g.fillStyle = cols[Math.floor(r() * cols.length)]
      const x = r() * w, y = r() * h, s = 3 + r() * 8
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + s, y + r() * s); g.lineTo(x + r() * s, y + s); g.closePath(); g.fill()
    }
  }, [rx, ry])

// Gambar logo asli, tinggi = hh, terpusat di (cx, cy)
function drawLogo(g, cx, cy, hh) {
  if (!logoReady) return
  const ww = (logoImg.naturalWidth / logoImg.naturalHeight) * hh
  g.drawImage(logoImg, cx - ww / 2, cy - hh / 2, ww, hh)
}

export const logoTexture = (bg = '#ffffff') =>
  make('logo' + bg, 512, 400, (g, w, h) => {
    if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h) }
    drawLogo(g, w / 2, h / 2, h * 1.0)
  }, undefined, true)

export const flagPolibatam = () =>
  make('flagpb', 256, 170, (g, w, h) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h)
    drawLogo(g, w / 2, h / 2, h * 1.12)
    g.strokeStyle = '#53c9e8'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6)
  }, undefined, true)

export const flagMerahPutih = () =>
  make('flagid', 64, 42, (g, w, h) => {
    g.fillStyle = '#d62828'; g.fillRect(0, 0, w, h / 2)
    g.fillStyle = '#ffffff'; g.fillRect(0, h / 2, w, h / 2)
  })

export const backdropTexture = () =>
  make('backdrop', 640, 600, (g, w, h) => {
    g.fillStyle = '#fbfcfd'; g.fillRect(0, 0, w, h)
    g.lineCap = 'round'
    const strokes = [['#1f3a6e', 460, 70, 590, 190, 14], ['#53c9e8', 60, 420, 150, 340, 9], ['#53c9e8', 480, 380, 560, 300, 8], ['#1f3a6e', 80, 120, 120, 70, 8]]
    for (const [c, x1, y1, x2, y2, lw] of strokes) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke() }
    drawLogo(g, w / 2, 290, 440)
    g.fillStyle = '#6b7280'; g.font = '18px Arial'; g.textAlign = 'center'; g.fillText('For Your Goals Beyond Horizon', w / 2, 530)
  }, undefined, true)

export const videotronTexture = () =>
  make('videotron', 1024, 320, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h)
    gr.addColorStop(0, '#0a2f7a'); gr.addColorStop(0.55, '#1a73d9'); gr.addColorStop(1, '#2ec1ee')
    g.fillStyle = gr; g.fillRect(0, 0, w, h)
    g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = 3
    for (let i = 0; i < 9; i++) {
      g.beginPath(); g.moveTo(0, 220 + i * 8)
      g.bezierCurveTo(w * 0.3, 80 + i * 14, w * 0.6, 300 - i * 10, w, 120 + i * 9); g.stroke()
    }
    g.fillStyle = 'rgba(255,255,255,0.08)'
    for (let i = 0; i < 9; i++) g.fillRect(640 + i * 38, 190 - i * 8, 30, 130 + i * 8)
    g.fillStyle = '#ffffff'
    g.beginPath(); g.roundRect(30, 30, 270, 260, 28); g.fill()
    drawLogo(g, 165, 160, 250)
    g.fillStyle = '#fff'; g.textAlign = 'left'
    g.font = '800 56px "Segoe UI", Arial'; g.fillText('FOR YOUR GOALS', 330, 130)
    g.font = '800 66px "Segoe UI", Arial'; g.fillText('BEYOND HORIZON', 330, 205)
    g.font = '600 24px "Segoe UI", Arial'; g.fillText('POLITEKNIK NEGERI BATAM', 334, 252)
  }, undefined, true)

export const tvTexture = () =>
  make('tv', 512, 300, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h)
    gr.addColorStop(0, '#f4f0ff'); gr.addColorStop(1, '#f7d6f0')
    g.fillStyle = gr; g.fillRect(0, 0, w, h)
    g.fillStyle = '#8b5cf6'; g.beginPath(); g.arc(150, 150, 90, 0, Math.PI * 2); g.fill()
    g.fillStyle = '#ec4899'; g.fillRect(40, 220, 440, 22)
    g.fillStyle = '#f59e0b'; g.beginPath(); g.arc(360, 120, 46, 0, Math.PI * 2); g.fill()
    g.fillStyle = '#334155'; g.font = '700 26px Arial'; g.fillText('Welcome to Polibatam', 220, 60)
  })

export const garudaTexture = () =>
  make('garuda', 512, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h)
    const gold = '#d9a514', dk = '#8a6508'
    g.save(); g.translate(w / 2, 230)
    for (const s of [-1, 1]) {
      for (let i = 0; i < 9; i++) {
        g.save(); g.scale(s, 1); g.rotate(-1.35 + i * 0.2)
        g.fillStyle = i % 2 ? gold : '#e8bd2b'; g.strokeStyle = dk; g.lineWidth = 2
        g.beginPath(); g.ellipse(120 + i * 6, 0, 120 - i * 4, 15, 0, 0, Math.PI * 2); g.fill(); g.stroke()
        g.restore()
      }
    }
    for (let i = 0; i < 5; i++) {
      g.save(); g.rotate(Math.PI / 2 + (i - 2) * 0.22)
      g.fillStyle = gold; g.strokeStyle = dk; g.lineWidth = 2
      g.beginPath(); g.ellipse(120, 0, 100, 14, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore()
    }
    g.fillStyle = gold; g.strokeStyle = dk
    g.beginPath(); g.ellipse(0, 20, 55, 100, 0, 0, Math.PI * 2); g.fill(); g.stroke()
    g.beginPath(); g.arc(8, -110, 36, 0, Math.PI * 2); g.fill(); g.stroke()
    g.beginPath(); g.moveTo(40, -112); g.lineTo(70, -100); g.lineTo(42, -92); g.closePath(); g.fill(); g.stroke()
    g.fillStyle = '#111'; g.beginPath(); g.arc(18, -118, 4, 0, 7); g.fill()
    g.restore()
    // perisai
    g.save(); g.translate(w / 2, 258)
    g.fillStyle = '#111'; g.strokeStyle = '#f1d27a'; g.lineWidth = 6
    g.beginPath(); g.moveTo(-50, -62); g.lineTo(50, -62); g.lineTo(50, 28); g.quadraticCurveTo(50, 78, 0, 96); g.quadraticCurveTo(-50, 78, -50, 28); g.closePath(); g.fill(); g.stroke()
    g.fillStyle = '#c1121f'; g.fillRect(-46, -56, 44, 38)
    g.fillStyle = '#f8f8f8'; g.fillRect(2, -56, 44, 38)
    g.fillStyle = '#f8f8f8'; g.fillRect(-46, -14, 44, 38)
    g.fillStyle = '#c1121f'; g.fillRect(2, -14, 44, 38)
    g.fillStyle = '#111'; g.beginPath(); g.arc(0, -16, 18, 0, 7); g.fill()
    g.fillStyle = '#f1d27a'; g.font = '700 22px Arial'; g.textAlign = 'center'; g.fillText('★', 0, -9)
    g.restore()
    g.fillStyle = '#f5f5f5'; g.fillRect(70, 410, 372, 34)
    g.strokeStyle = dk; g.lineWidth = 3; g.strokeRect(70, 410, 372, 34)
    g.fillStyle = '#111'; g.font = '700 18px Arial'; g.textAlign = 'center'; g.fillText('BHINNEKA TUNGGAL IKA', w / 2, 434)
  })

export const portraitTexture = (caption) =>
  make('portrait' + caption, 256, 340, (g, w, h) => {
    g.fillStyle = '#5a3a22'; g.fillRect(0, 0, w, h)
    g.fillStyle = '#b5121b'; g.fillRect(14, 14, w - 28, h - 70)
    const gr = g.createLinearGradient(0, 14, 0, h - 56); gr.addColorStop(0, '#d9232d'); gr.addColorStop(1, '#8e0f16')
    g.fillStyle = gr; g.fillRect(14, 14, w - 28, h - 70)
    g.fillStyle = '#d7b79a'; g.beginPath(); g.arc(w / 2, 120, 44, 0, 7); g.fill()
    g.fillStyle = '#1f2937'; g.beginPath(); g.moveTo(40, h - 56); g.quadraticCurveTo(w / 2, 150, w - 40, h - 56); g.fill()
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(w / 2 - 14, 176); g.lineTo(w / 2, 230); g.lineTo(w / 2 + 14, 176); g.fill()
    g.fillStyle = '#f5e7c8'; g.font = '700 20px Arial'; g.textAlign = 'center'; g.fillText(caption, w / 2, h - 22)
  })

export const labelTexture = (text, { w = 512, h = 128, fg = '#0b1b1b', bg = null, font = '800 64px "Segoe UI", Arial', align = 'center' } = {}) =>
  make(`lbl|${text}|${fg}|${bg}|${w}x${h}|${font}|${align}`, w, h, (g) => {
    if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h) }
    g.fillStyle = fg; g.font = font; g.textBaseline = 'middle'; g.textAlign = align
    const lines = text.split('\n')
    const lh = h / lines.length
    lines.forEach((ln, i) => g.fillText(ln, align === 'center' ? w / 2 : 16, lh * (i + 0.5), w - 24))
  })

export const floorDecal = () =>
  make('floordecal', 1024, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h)
    g.fillStyle = 'rgba(233,223,199,0.55)'
    g.font = 'italic 700 190px "Segoe Script", "Brush Script MT", cursive'
    g.textAlign = 'center'; g.textBaseline = 'middle'
    g.fillText('polibatam', w / 2, h / 2)
  })
