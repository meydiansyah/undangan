// Papan Kisah Kami: tiga babak berjajar di bawah satu atap, tiap babak punya lukisan sendiri.
import * as THREE from 'three'
import { mesh, box, cyl, ball, outlined, canvasTexture } from './toon.js'

const GOLD = 0xf2bb45
const WOOD = 0x7a4327
export const JARAK = 2.2 // antar babak

const MARUN = '#7d1538'
const KULIT = '#f2c49c'

// Nia (berhijab) atau Riski (rambut diikat), dilukis dari tengah bawah. arah 1 menghadap kanan.
function tokoh(g, x, y, s, wanita, arah, ponsel) {
  g.save()
  g.translate(x, y)
  g.scale(s * arah, s)
  const bulat = (cx, cy, rx, ry, warna, putar = 0) => {
    g.fillStyle = warna
    g.beginPath()
    g.ellipse(cx, cy, rx, ry, putar, 0, 7)
    g.fill()
  }
  // Badan.
  g.fillStyle = wanita ? MARUN : '#8a1c2c'
  g.beginPath()
  g.moveTo(-15, -64)
  g.quadraticCurveTo(-30, -30, wanita ? -34 : -20, 0)
  g.lineTo(wanita ? 34 : 20, 0)
  g.quadraticCurveTo(28, -30, 15, -64)
  g.fill()
  if (wanita) for (let i = 0; i < 9; i++) bulat(-20 + ((i * 17) % 42), -8 - ((i * 13) % 40), 2.4, 2.4, i % 2 ? '#fff3d9' : '#f0a3b4')
  else {
    g.fillStyle = '#efe6d2'
    g.beginPath()
    g.moveTo(3, -62)
    g.lineTo(16, -60)
    g.lineTo(14, -34)
    g.fill()
  }
  if (wanita) bulat(-2, -84, 27, 29, MARUN)
  else {
    bulat(-25, -92, 9, 9, '#241712')
    bulat(-3, -88, 24, 25, '#241712')
  }
  bulat(5, -82, 19, 21, KULIT)
  if (!wanita) {
    bulat(3, -103, 20, 9, '#241712', -0.1)
    bulat(13, -72, 6, 1.6, '#3a241a')
  }
  bulat(12, -84, 2.4, 3.4, '#2a150e')
  bulat(8, -75, 4, 2.6, '#ee9a86')
  // Lengan memegang ponsel yang menyala.
  if (ponsel) {
    g.strokeStyle = wanita ? '#94204a' : '#9c2536'
    g.lineWidth = 11
    g.lineCap = 'round'
    g.beginPath()
    g.moveTo(4, -48)
    g.lineTo(27, -40)
    g.stroke()
    bulat(31, -42, 6, 6, KULIT)
    g.fillStyle = '#1f2a44'
    g.fillRect(31, -62, 9, 21)
    g.fillStyle = '#bfe6ff'
    g.fillRect(29.5, -60, 3, 17)
  }
  g.restore()
}

const hati = (g, x, y, r, warna) => {
  g.fillStyle = warna
  g.beginPath()
  g.moveTo(x, y + r)
  g.bezierCurveTo(x - r * 1.9, y - r * 0.3, x - r * 0.9, y - r * 1.5, x, y - r * 0.5)
  g.bezierCurveTo(x + r * 0.9, y - r * 1.5, x + r * 1.9, y - r * 0.3, x, y + r)
  g.fill()
}
const langit = (g, w, h, ...warna) => {
  const l = g.createLinearGradient(0, 0, 0, h)
  warna.forEach((c, i) => l.addColorStop(i / (warna.length - 1), c))
  g.fillStyle = l
  g.fillRect(0, 0, w, h)
}
const kotak = (g, x, y, w, h, r, warna) => {
  g.fillStyle = warna
  g.beginPath()
  g.roundRect(x, y, w, h, r)
  g.fill()
}

const LUKISAN = [
  // 2021: saling melihat hanya lewat layar, dari jendela yang berbeda.
  (g, w, h) => {
    langit(g, w, h, '#24305c', '#5b4a86', '#d9839a')
    g.fillStyle = '#fff3d9'
    for (let i = 0; i < 26; i++) g.fillRect((i * 83) % w, (i * 47) % 150, 3, 3)
    for (const [x, warna] of [[24, '#ffd98a'], [w - 204, '#ffd98a']]) {
      kotak(g, x - 12, 92, 204, h, 18, '#6b3a24')
      kotak(g, x, 106, 180, h, 10, warna)
      g.fillStyle = '#6b3a24'
      g.fillRect(x + 84, 106, 10, 60)
      g.fillRect(x, 160, 180, 8)
    }
    tokoh(g, 106, h, 1.45, false, 1, true)
    tokoh(g, w - 108, h, 1.45, true, -1, true)
    for (let i = 0; i < 5; i++) hati(g, w / 2 - 56 + i * 28, 176 - Math.sin((i / 4) * Math.PI) * 58, 8 + (i % 2) * 5, i % 2 ? '#f0708a' : '#ffe3ea')
  },
  // Terpisah jarak dan waktu, lalu semesta mempertemukan: dua pantai, satu bulan, satu perahu yang menyeberang.
  (g, w, h) => {
    langit(g, w, h, '#1f3f63', '#4a7f98', '#f3c08c')
    g.fillStyle = '#fff3d9'
    g.beginPath()
    g.arc(w / 2, 104, 50, 0, 7)
    g.fill()
    g.fillStyle = '#2f7f96'
    g.fillRect(0, 226, w, h)
    for (let i = 0; i < 9; i++) kotak(g, w / 2 - 34 + (i % 3) * 14 - i, 236 + i * 14, 58 - i * 2, 5, 3, 'rgba(255,243,217,0.75)')
    for (const s of [-1, 1]) {
      g.fillStyle = '#5b8f4a'
      g.beginPath()
      g.ellipse(w / 2 + s * 262, h + 6, 150, 92, 0, 0, 7)
      g.fill()
    }
    tokoh(g, 92, h - 62, 1.15, false, 1)
    tokoh(g, w - 92, h - 62, 1.15, true, -1)
    // Perahu lampion di tengah.
    g.fillStyle = '#6b3a24'
    g.beginPath()
    g.moveTo(w / 2 - 50, 268)
    g.quadraticCurveTo(w / 2, 316, w / 2 + 50, 268)
    g.fill()
    kotak(g, w / 2 - 15, 222, 30, 42, 12, '#f29a3f')
    hati(g, w / 2, 243, 9, '#fff3d9')
  },
  // 2024: pintu terbuka kembali, berdampingan di bawah lampion.
  (g, w, h) => {
    langit(g, w, h, '#f7a86c', '#ffd9a0', '#ffeccb')
    kotak(g, w / 2 - 138, 40, 276, h, [138, 138, 0, 0], '#6b3a24')
    kotak(g, w / 2 - 118, 60, 236, h, [118, 118, 0, 0], '#fff6df')
    for (const s of [-1, 1]) {
      // Daun pintu terbuka ke samping.
      g.fillStyle = '#b3262b'
      g.beginPath()
      g.moveTo(w / 2 + s * 132, 130)
      g.lineTo(w / 2 + s * 214, 104)
      g.lineTo(w / 2 + s * 214, h)
      g.lineTo(w / 2 + s * 132, h)
      g.fill()
      g.fillStyle = '#f2bb45'
      g.fillRect(w / 2 + s * 173 - 12, 190, 24, 70)
    }
    g.strokeStyle = '#6b3a24'
    g.lineWidth = 3
    g.beginPath()
    g.moveTo(0, 26)
    g.quadraticCurveTo(w / 2, 84, w, 26)
    g.stroke()
    for (let i = 1; i < 8; i++) {
      const t = i / 8
      kotak(g, t * w - 9, 28 + 4 * 29 * t * (1 - t), 18, 24, 8, ['#e8566f', '#f2bb45', '#3f9c6c'][i % 3])
    }
    tokoh(g, w / 2 - 52, h, 1.6, false, 1)
    tokoh(g, w / 2 + 54, h, 1.6, true, -1)
    hati(g, w / 2 + 2, 134, 17, '#e0455f')
  },
]

// Rangka kayu dan ketiga lukisannya. Atap dan papan tulisnya dipasang di world.js.
export function rangkaKisah() {
  const g = new THREE.Group()
  g.add(outlined(box(3 * JARAK + 0.5, 0.3, 0.9, WOOD, 0, 0.15, 0), 0.04), box(3 * JARAK + 0.54, 0.07, 0.94, GOLD, 0, 0.31, 0))
  g.add(outlined(box(3 * JARAK + 0.3, 3.7, 0.16, WOOD, 0, 2.15, -0.16), 0.04))
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * JARAK
    g.add(outlined(cyl(0.11, 0.13, 3.9, 0xa8231f, x, 2.2, 0.02, 12), 0.03))
    for (const y of [0.55, 2.3, 3.9]) g.add(cyl(0.165, 0.165, 0.09, GOLD, x, y, 0.02, 12))
  }
  LUKISAN.forEach((lukis, i) => {
    const x = (i - 1) * JARAK
    const map = canvasTexture(512, 340, (c) => {
      c.save()
      lukis(c, 512, 340)
      c.restore()
    })
    g.add(box(1.9, 1.32, 0.08, GOLD, x, 3.15, 0), mesh(new THREE.PlaneGeometry(1.76, 1.17), new THREE.MeshBasicMaterial({ map }), x, 3.15, 0.045))
  })
  // Lampion di kedua ujung.
  for (const s of [-1, 1]) {
    const x = s * (1.5 * JARAK + 0.55)
    const lampion = outlined(ball(0.27, s < 0 ? 0xe8566f : 0xf29a3f, x, 3.3, 0), 0.03)
    lampion.scale.y = 1.2
    g.add(lampion, cyl(0.14, 0.14, 0.07, GOLD, x, 3.62, 0, 12), cyl(0.14, 0.14, 0.07, GOLD, x, 2.98, 0, 12), cyl(0.02, 0.02, 0.5, WOOD, x, 3.88, 0, 6))
    for (const dx of [-0.05, 0.05]) g.add(cyl(0.018, 0.018, 0.3, GOLD, x + dx, 2.8, 0, 5))
  }
  return g
}
