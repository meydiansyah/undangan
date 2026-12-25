// Rumah gadang: atap bergonjong yang melengkung, dinding berukir yang condong keluar, tangga beratap, dan rangkiang.
import * as THREE from 'three'
import { mat, mesh, box, cyl, cone, ball, outlined, canvasTexture, merge } from './toon.js'

const GOLD = 0xf2bb45
const RED = 0xa8231f
const WOOD = 0x7a4327
const IJUK = 0x3d2b27
const GREEN = 0x2f7d57

const once = (make) => {
  let made
  return () => (made ??= make())
}

// Ijuk: serat tegak berlapis.
const thatch = once(() => {
  const map = canvasTexture(256, 256, (g, w) => {
    g.fillStyle = '#4a342e'
    g.fillRect(0, 0, w, w)
    for (let i = 0; i < 520; i++) {
      const x = (i * 97) % w
      const y = (i * 53) % w
      g.fillStyle = ['rgba(28,18,16,0.5)', 'rgba(122,90,74,0.45)', 'rgba(82,58,50,0.6)'][i % 3]
      g.fillRect(x, y, 2, 26 + (i % 5) * 7)
    }
    for (let y = 0; y < w; y += 64) {
      g.fillStyle = 'rgba(20,12,10,0.55)'
      g.fillRect(0, y, w, 6)
    }
  })
  map.wrapS = map.wrapT = THREE.RepeatWrapping
  return new THREE.MeshToonMaterial({ map, side: THREE.DoubleSide })
})

// Ukiran Minang: sulur kaluak paku emas dan hijau di atas merah, dibingkai pucuk rebung.
const carved = once(() => {
  const map = canvasTexture(2048, 512, (g, w, h) => {
    g.fillStyle = '#a8231f'
    g.fillRect(0, 0, w, h)
    const curl = (x, y, r, dir, color, width) => {
      g.strokeStyle = color
      g.lineWidth = width
      g.lineCap = 'round'
      g.beginPath()
      for (let i = 0; i <= 40; i++) {
        const t = i / 40
        const a = dir * t * Math.PI * 3.2 + Math.PI / 2
        const d = r * (1 - t * 0.85)
        g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * d, y + Math.sin(a) * d)
      }
      g.stroke()
    }
    const cell = 128
    for (let x = 0; x < w; x += cell) {
      for (const y of [172, 300]) {
        curl(x + 36, y, 40, 1, '#f2bb45', 9)
        curl(x + 92, y, 40, -1, '#f2bb45', 9)
        g.fillStyle = '#3f9c6c'
        for (const s of [-1, 1]) {
          g.beginPath()
          g.ellipse(x + 64 + s * 15, y + 46, 17, 8, s * 0.7, 0, Math.PI * 2)
          g.fill()
        }
        g.fillStyle = '#fff3d9'
        g.beginPath()
        g.arc(x + 64, y - 34, 7, 0, Math.PI * 2)
        g.fill()
      }
      g.fillStyle = '#2a1714'
      g.fillRect(x - 4, 60, 8, h - 130)
    }
    // Pita atas dan bawah.
    for (const [y, dir] of [[0, 1], [h - 74, -1]]) {
      g.fillStyle = '#2a1714'
      g.fillRect(0, y, w, 74)
      for (let x = 0; x < w; x += 64) {
        g.fillStyle = (x / 64) % 2 ? '#3f9c6c' : '#f2bb45'
        g.beginPath()
        g.moveTo(x + 4, dir > 0 ? y + 8 : y + 66)
        g.lineTo(x + 60, dir > 0 ? y + 8 : y + 66)
        g.lineTo(x + 32, dir > 0 ? y + 64 : y + 10)
        g.fill()
      }
      g.fillStyle = '#f2bb45'
      g.fillRect(0, dir > 0 ? y + 70 : y - 4, w, 8)
    }
  })
  return new THREE.MeshToonMaterial({ map })
})

// Sasak: anyaman bambu penutup kolong.
const woven = once(() => {
  const map = canvasTexture(128, 128, (g, w) => {
    g.fillStyle = '#5a3520'
    g.fillRect(0, 0, w, w)
    g.strokeStyle = '#b98a50'
    g.lineWidth = 7
    for (let i = -w; i < w * 2; i += 32) {
      g.beginPath()
      g.moveTo(i, 0)
      g.lineTo(i + w, w)
      g.moveTo(i + w, 0)
      g.lineTo(i, w)
      g.stroke()
    }
  })
  map.wrapS = map.wrapT = THREE.RepeatWrapping
  map.repeat.set(12, 1.4)
  return new THREE.MeshToonMaterial({ map })
})

// Balok yang sisi atasnya lebih lebar, seperti dinding rumah gadang yang condong keluar.
// lajur: bagian lembar ukiran yang dipakai, supaya ukiran di rumah kecil tidak terjepit.
function flare(w, d, w2, d2, h, material, lajur = 1) {
  const geo = new THREE.BoxGeometry(w, h, d)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    if (pos.getY(i) > 0) pos.setXYZ(i, (pos.getX(i) * w2) / w, h / 2, (pos.getZ(i) * d2) / d)
  }
  const { uv } = geo.attributes
  for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * lajur)
  geo.computeVertexNormals()
  return outlined(mesh(geo, material), 0.05)
}

// Satu bentang atap: bubungan melengkung naik ke dua gonjong, lereng cekung ke cucuran di depan dan belakang.
export function atap(L, D, rise, horn) {
  const g = new THREE.Group()
  const at = (u, v) => {
    const a = Math.abs(u)
    const t = Math.abs(v)
    const ridge = rise + horn * (0.35 * a * a + 0.65 * a ** 7)
    const eave = horn * 0.2 * a ** 3
    return new THREE.Vector3(
      u * L * (1 + 0.1 * (1 - t) * a * a),
      eave + (ridge - eave) * (1 - t) ** 1.5,
      v * D * (1 - 0.3 * a ** 3),
    )
  }
  const grid = (cols, rows, point, uv) => {
    const p = []
    const q = []
    const index = []
    for (let i = 0; i <= cols; i++) {
      for (let j = 0; j <= rows; j++) {
        p.push(...point(i / cols, j / rows).toArray())
        q.push(...uv(i / cols, j / rows))
        if (i < cols && j < rows) {
          const k = i * (rows + 1) + j
          index.push(k, k + 1, k + rows + 1, k + 1, k + rows + 2, k + rows + 1)
        }
      }
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3))
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(q, 2))
    geo.setIndex(index)
    geo.computeVertexNormals()
    return geo
  }
  g.add(mesh(grid(28, 10, (i, j) => at(i * 2 - 1, j * 2 - 1), (i, j) => [i * L * 0.9, Math.abs(j * 2 - 1) * 1.6]), thatch()))

  const line = (points, r, color) => g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 26, r, 5), color))
  const along = Array.from({ length: 25 }, (_, i) => i / 12 - 1)
  line(along.map((u) => at(u, 0)), 0.09, GOLD)
  for (const v of [-1, 1]) line(along.map((u) => at(u, v)), 0.09, GOLD)

  for (const s of [-1, 1]) {
    // Singok: penutup segitiga di ujung atap.
    const side = mat(RED).clone()
    side.side = THREE.DoubleSide
    g.add(mesh(grid(12, 1, (i, j) => (j ? at(s, i * 2 - 1) : at(s, i * 2 - 1).setY(horn * 0.2)).multiply(new THREE.Vector3(0.985, 1, 1)), (i, j) => [i, j]), side))
    line([-1, -0.6, -0.25, 0, 0.25, 0.6, 1].map((v) => at(s, v)), 0.07, GOLD)
    // Gonjong: tanduk yang meruncing ke langit.
    const tip = at(s, 0)
    const size = 0.6 + horn * 0.35
    const spike = new THREE.Group()
    spike.add(cone(0.17, size, IJUK, 0, size / 2, 0, 12), cyl(0.13, 0.15, 0.1, GOLD, 0, size * 0.3, 0, 12))
    spike.add(cone(0.075, size * 0.5, GOLD, 0, size * 0.95, 0, 10))
    spike.position.set(tip.x, tip.y - 0.12, 0)
    spike.rotation.z = -0.3 * s
    g.add(spike)
  }
  return g
}

function window_(x) {
  const g = new THREE.Group()
  g.add(box(1.02, 1.5, 0.12, GOLD, 0, 0, 0), box(0.82, 1.3, 0.14, 0x2e1712, 0, 0, 0.01))
  for (const s of [-1, 1]) {
    // Daun jendela terbuka ke samping.
    const leaf = new THREE.Group()
    leaf.add(box(0.44, 1.36, 0.07, GREEN, 0.22 * s, 0, 0), box(0.26, 0.48, 0.09, GOLD, 0.22 * s, 0.32, 0), box(0.26, 0.48, 0.09, GOLD, 0.22 * s, -0.32, 0))
    leaf.position.set(0.5 * s, 0, 0.06)
    leaf.rotation.y = -0.5 * s
    g.add(leaf)
  }
  for (let i = -1; i <= 1; i++) g.add(box(0.06, 0.42, 0.08, GOLD, i * 0.25, -0.42, 0.08))
  g.add(box(1.2, 0.12, 0.3, GOLD, 0, -0.8, 0.08))
  g.position.set(x, 0.02, 0)
  return g
}

export function rumahGadang() {
  const g = new THREE.Group()
  const FLOOR = 1.7
  const WALL = 2.7

  // Kolong: tiang dan anyaman bambu.
  g.add(box(12.2, FLOOR - 0.2, 0.12, woven(), 0, FLOOR / 2, 1.1))
  for (let x = -5.95; x <= 6; x += 1.7) {
    g.add(outlined(cyl(0.17, 0.21, FLOOR, WOOD, x, FLOOR / 2, 1.75, 10), 0.03), cyl(0.3, 0.34, 0.16, 0xb8a48c, x, 0.08, 1.75, 10))
  }
  g.add(outlined(box(13, 0.32, 4.4, WOOD, 0, FLOOR, 0), 0.05), box(13.1, 0.1, 4.5, GOLD, 0, FLOOR + 0.18, 0))

  // Dinding berukir, condong keluar ke atas.
  const wall = flare(12.6, 3.9, 13.8, 4.7, WALL, carved())
  wall.position.y = FLOOR + 0.2 + WALL / 2
  g.add(wall)
  const front = new THREE.Group()
  front.position.set(0, wall.position.y, 2.17)
  front.rotation.x = Math.atan(0.4 / WALL)
  for (const x of [-5.2, -3.1, 3.1, 5.2]) front.add(window_(x))
  for (const x of [-6.25, -4.15, 4.15, 6.25]) front.add(box(0.16, WALL, 0.14, 0x2a1714, x, 0, 0))
  g.add(front)

  // Atap bertingkat: bentang bawah yang panjang, lalu bentang atas yang lebih pendek.
  const top = FLOOR + WALL + 0.15
  const low = atap(7.6, 3.4, 1.5, 1.9)
  low.position.y = top
  const high = atap(4.7, 2.5, 1.5, 1.9)
  high.position.y = top + 0.95
  g.add(low, high)

  // Anjungan: pintu, tangga, dan atap kecilnya sendiri.
  g.add(outlined(box(3.4, 0.3, 1.7, WOOD, 0, FLOOR, 2.9), 0.05), box(3.5, 0.1, 1.8, GOLD, 0, FLOOR + 0.17, 2.9))
  g.add(box(1.9, 2.5, 0.16, GOLD, 0, FLOOR + 1.45, 2.2), box(1.55, 2.25, 0.18, 0x2e1712, 0, FLOOR + 1.35, 2.22))
  for (const s of [-1, 1]) {
    g.add(outlined(cyl(0.12, 0.14, 2.3, RED, 1.5 * s, FLOOR + 1.3, 3.55, 12), 0.025))
    for (const y of [0.4, 1.3, 2.2]) g.add(cyl(0.18, 0.18, 0.1, GOLD, 1.5 * s, FLOOR + y, 3.55, 12))
    // Langkan di kiri dan kanan tangga.
    for (let i = 0; i < 3; i++) g.add(box(0.09, 0.6, 0.09, GOLD, (1 + i * 0.2) * s, FLOOR + 0.5, 3.65))
    g.add(box(0.62, 0.1, 0.13, WOOD, 1.2 * s, FLOOR + 0.82, 3.65))
  }
  for (let i = 0; i < 5; i++) g.add(outlined(box(1.7, 0.16, 0.34, 0x9a5a34, 0, FLOOR - 0.3 - i * 0.31, 3.85 + i * 0.26), 0.03))
  g.add(box(3.7, 0.4, 0.14, carved(), 0, FLOOR + 2.5, 3.62))
  const porch = atap(2.15, 1.35, 0.85, 1.1)
  porch.position.set(0, FLOOR + 2.6, 2.95)
  g.add(porch)
  return merge(g)
}

// Rangkiang: lumbung padi kecil di halaman rumah gadang.
export function rangkiang() {
  const g = new THREE.Group()
  for (const x of [-0.65, 0.65]) for (const z of [-0.55, 0.55]) g.add(cyl(0.09, 0.11, 1.3, WOOD, x, 0.65, z, 8))
  g.add(box(1.8, 0.16, 1.6, GOLD, 0, 1.3, 0))
  const body = flare(1.4, 1.2, 1.9, 1.6, 1.5, carved(), 0.1875)
  body.position.y = 2.1
  g.add(body, box(0.62, 0.72, 0.1, GOLD, 0, 2.12, 0.72), box(0.46, 0.56, 0.12, GREEN, 0, 2.12, 0.73))
  for (const x of [-0.76, 0.76]) {
    const post = box(0.1, 1.5, 0.1, 0x2a1714, x, 2.1, 0.7)
    post.rotation.set(0.13, 0, x * -0.2)
    g.add(post)
  }
  const roof = atap(1.45, 1.25, 0.95, 1)
  roof.position.y = 2.85
  g.add(roof, ball(0.1, GOLD, 0, 2.7, 0.95))
  return merge(g)
}
