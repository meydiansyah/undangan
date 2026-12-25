// Latar jauh: langit senja, gunung bervolume, sawah bertingkat, teluk, dan pulau. Semua dari kode.
import * as THREE from 'three'
import { mat, mesh, cyl, cone, steps, canvasTexture, merge, flexible } from './toon.js'

const GOLD = 0xf2bb45
const RED = 0xb3262b
const IVORY = 0xfff3d9

// Acak tetapi tetap sama tiap dibuka.
let seed = 11
export const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
export const between = (a, b) => a + rand() * (b - a)

export const basic = (color, extra) => new THREE.MeshBasicMaterial({ color, ...extra })
export function flat(geo, material, y, x = 0, z = 0) {
  const m = mesh(geo, material, x, y, z)
  m.rotation.x = -Math.PI / 2
  m.castShadow = false
  return m
}
export function tiled(size, repeatX, repeatY, draw, h = size) {
  const t = canvasTexture(size, h, draw)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(repeatX, repeatY)
  return t
}
const doubles = new Map()
export function doubled(color) {
  if (!doubles.has(color)) {
    const m = mat(color).clone()
    m.side = THREE.DoubleSide
    doubles.set(color, m)
  }
  return doubles.get(color)
}

/* ---------- tumbuhan ---------- */

// Pelepah kelapa: helai bergerigi yang melipat di tulang daun dan merunduk ke ujung.
const frond = (() => {
  const n = 8
  const p = []
  const index = []
  for (let i = 0; i <= n; i++) {
    const t = i / n
    const y = 0.95 * t - 1.85 * t * t
    const w = 0.52 * Math.sin(Math.PI * Math.min(1, 0.14 + t * 0.86)) ** 0.7 * (i % 2 ? 1 : 0.7)
    p.push(2.7 * t, y - w * 0.45, -w, 2.7 * t, y, 0, 2.7 * t, y - w * 0.45, w)
    if (i < n) for (const k of [i * 3, i * 3 + 1]) index.push(k, k + 1, k + 3, k + 1, k + 4, k + 3)
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((p.length / 3) * 2).fill(0), 2))
  geo.setIndex(index)
  geo.computeVertexNormals()
  return geo
})()

export function palm(h, lean) {
  const g = new THREE.Group()
  const trunk = new THREE.CatmullRomCurve3([0, 0.33, 0.66, 1].map((t) => new THREE.Vector3(lean * t * t, t * h, 0)))
  g.add(mesh(new THREE.TubeGeometry(trunk, 6, 0.19, 6), 0xb98150))
  for (let i = 0; i < 11; i++) {
    const leaf = mesh(frond, doubled(i % 2 ? 0x3f9f5c : 0x62bd62), lean, h, 0)
    leaf.rotation.set(0, (i / 11) * Math.PI * 2, i % 2 ? 0.28 : -0.05)
    leaf.scale.setScalar(i % 2 ? 0.85 : 1)
    g.add(flexible(leaf, (x) => 0.11 * x)) // ujung pelepah paling lentur
  }
  for (let i = 0; i < 3; i++) g.add(mesh(new THREE.SphereGeometry(0.24, 7, 5), 0x8a5a2e, lean + Math.cos(i * 2.1) * 0.26, h - 0.22, Math.sin(i * 2.1) * 0.26))
  return g
}

// Pohon rindang: kamboja berbunga atau pohon hijau biasa.
export function tree(flowering, seg = 12) {
  const g = new THREE.Group()
  g.add(cyl(0.2, 0.32, 2.2, 0x8a5a3a, 0, 1.1, 0, 7))
  const crown = flowering ? [0xf08aa0, 0xf6a3b4, 0xe4748f] : [0x4f9e52, 0x66b35c, 0x3f8a4a]
  for (const [x, y, z, r, c] of [[0, 3, 0, 1.35, 0], [-0.95, 2.6, 0.3, 0.9, 1], [0.95, 2.7, -0.2, 0.95, 2], [0.2, 3.9, 0.1, 0.85, 1]]) {
    g.add(flexible(mesh(new THREE.SphereGeometry(r, seg, Math.ceil(seg * 0.7)), crown[c], x, y, z), (_, up) => 0.07 * (y + up - 1.6)))
  }
  return g
}

/* ---------- langit ---------- */

// Belahan langit utara, yang dihadapi kamera biasa. Belahan selatan adalah cerminannya tanpa matahari, jadi sambungannya rapat.
let benihLangit
function sky(scene, utara = true) {
  if (utara) benihLangit = seed
  else seed = benihLangit
  const map = canvasTexture(2048, 1024, (g, w, h) => {
    const X = (deg) => ((deg + 90) / 180) * w
    const Y = (deg) => h - (deg / 90) * h
    const fade = g.createLinearGradient(0, 0, 0, h)
    for (const [deg, c] of [[90, '#3f62ad'], [58, '#5c7fcb'], [38, '#8f9be0'], [26, '#b493d6'], [17, '#e08cb4'], [10, '#fb9a86'], [4, '#ffbd7a'], [0, '#ffd79a']]) fade.addColorStop(1 - deg / 90, c)
    g.fillStyle = fade
    g.fillRect(0, 0, w, h)
    const sx = X(-8.5)
    const sy = Y(9)

    // Bintang pertama di langit yang mulai gelap.
    for (let i = 0; i < 90; i++) {
      g.fillStyle = `rgba(255,250,230,${0.25 + rand() * 0.5})`
      g.fillRect(rand() * w, rand() ** 1.4 * h * 0.5, 2, 2)
    }
    // Berkas cahaya dan pendar matahari.
    if (utara) {
      g.save()
      g.translate(sx, sy)
      for (let i = 0; i < 13; i++) {
        const ray = g.createLinearGradient(0, 0, 0, -620)
        ray.addColorStop(0, 'rgba(255,232,170,0.24)')
        ray.addColorStop(1, 'rgba(255,214,160,0)')
        g.save()
        g.rotate((i - 6) * 0.25 + 0.06)
        g.fillStyle = ray
        g.beginPath()
        g.moveTo(-6, 0)
        g.lineTo(-24 - (i % 3) * 16, -620)
        g.lineTo(24 + (i % 2) * 22, -620)
        g.lineTo(6, 0)
        g.fill()
        g.restore()
    }
    for (const [r, c] of [[300, '255,186,110'], [130, '255,236,180']]) {
      const glow = g.createRadialGradient(0, 0, 10, 0, 0, r)
      glow.addColorStop(0, `rgba(${c},0.7)`)
      glow.addColorStop(1, `rgba(${c},0)`)
      g.fillStyle = glow
      g.fillRect(-r, -r, r * 2, r * 2)
    }
    g.fillStyle = '#fff6d2'
    g.beginPath()
    g.arc(0, 0, 40, 0, Math.PI * 2)
    g.fill()
    g.restore()
    }

    // Awan tipis yang tertarik angin.
    for (let i = 0; i < 46; i++) {
      const y = Y(between(17, 52))
      g.fillStyle = `rgba(${i % 3 ? '255,206,196' : '255,238,214'},${between(0.1, 0.32)})`
      g.beginPath()
      g.ellipse(rand() * w, y, between(70, 240), between(3, 9), between(-0.06, 0.02), 0, Math.PI * 2)
      g.fill()
    }
    // Gumpalan awan: sisi teduh ungu, badan merah muda, tepi emas ke arah matahari.
    const bank = (deg, up, size) => {
      const cx = X(deg)
      const cy = Y(up)
      const puffs = Array.from({ length: 9 }, (_, i) => [(i - 4) * size * 0.42, -Math.abs(Math.sin(i * 1.9 + deg)) * size * 0.42, size * (0.52 - Math.abs(i - 4) * 0.075)])
      const toward = Math.sign(sx - cx) || 1
      for (const [dx, dy, k, c] of [[0, 0, 1, '#b98cbf'], [toward * 0.06, -0.09, 0.93, '#f3b0b4'], [toward * 0.14, -0.2, 0.74, '#ffd3b0'], [toward * 0.2, -0.29, 0.5, '#fff0cf']]) {
        g.fillStyle = c
        g.save()
        g.beginPath()
        g.rect(cx - size * 3, cy - size * 2, size * 6, size * 2)
        g.clip()
        g.beginPath()
        for (const [x, y, r] of puffs) {
          g.moveTo(cx + x + dx * size + r * k, cy + y + dy * size)
          g.arc(cx + x + dx * size, cy + y + dy * size, r * k, 0, Math.PI * 2)
        }
        g.fill()
        g.restore()
      }
    }
    for (const [deg, up, size] of [[-62, 13, 62], [-41, 19, 46], [-24, 14.5, 38], [3, 22, 44], [17, 17, 60], [33, 24, 52], [50, 15, 70], [70, 21, 54]]) bank(deg, up, size)
  })
  map.wrapS = THREE.RepeatWrapping
  map.repeat.x = -1 // dilihat dari dalam, jadi dibalik
  const dome = new THREE.SphereGeometry(420, 40, 20, Math.PI, Math.PI, 0, Math.PI / 2 + 0.06)
  if (!utara) dome.scale(1, 1, -1)
  const m = mesh(dome, basic(0xffffff, { map, side: utara ? THREE.BackSide : THREE.FrontSide, fog: false, depthWrite: false }))
  m.renderOrder = 1 // digambar terakhir, hanya di bagian yang tidak tertutup benda
  scene.add(m)
}

/* ---------- gunung ---------- */

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
// Tinggi lereng: kerucut cekung dengan alur air yang makin dalam di tengah lereng.
const slope = (p, a, rho) => {
  const folds = Math.sin(a * 7 + p.x) * 0.6 + Math.sin(a * 13 + p.z * 0.7) * 0.4
  return p.h * ((1 - rho) ** 1.45 + folds * 0.13 * Math.sin(Math.PI * rho) * (1 - rho * 0.4)) * (rho >= 1 ? 0 : 1)
}
function peak(p) {
  const A = p.far ? 40 : 52
  const N = 11
  const pos = []
  const col = []
  const uv = []
  const index = []
  const low = new THREE.Color(p.low)
  const high = new THREE.Color(p.high)
  const warm = new THREE.Color(0xffc49a)
  const cool = new THREE.Color(0x4a5f8c)
  const c = new THREE.Color()
  for (let j = 0; j <= N; j++) {
    const rho = (j / N) ** 0.9
    for (let i = 0; i <= A; i++) {
      const a = (i / A) * Math.PI * 2
      const y = slope(p, a, rho)
      pos.push(Math.cos(a) * rho * p.r, y - 0.6, Math.sin(a) * rho * p.r)
      uv.push(0, 0)
      const fold = Math.sin(a * 7 + p.x) * 0.6 + Math.sin(a * 13 + p.z * 0.7) * 0.4
      c.copy(low).lerp(high, smooth(0.08, 0.85, y / p.h))
      c.lerp(cool, Math.max(0, -fold) * 0.34 * Math.sin(Math.PI * rho)) // alur yang teduh
      c.lerp(warm, Math.max(0, -Math.cos(a) * 0.55 + fold * 0.25) * 0.5 * smooth(0.1, 0.6, y / p.h)) // sisi ke arah matahari
      col.push(c.r, c.g, c.b)
      if (j < N && i < A) {
        const k = j * (A + 1) + i
        index.push(k, k + 1, k + A + 1, k + 1, k + A + 2, k + A + 1)
      }
    }
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  geo.setIndex(index)
  geo.computeVertexNormals()
  return geo
}

// Dekat ke jauh. Puncak kembar di kanan (Singgalang dan Marapi), tanjung rendah di seberang teluk.
const PEAKS = [
  { x: 27, z: -150, r: 36, h: 19, low: 0x7fb357, high: 0x4f8f6d },
  { x: 74, z: -148, r: 44, h: 25, low: 0x86b75a, high: 0x57947a },
  { x: -6, z: -196, r: 40, h: 15, low: 0x79a877, high: 0x6c93a0, far: true },
  { x: 48, z: -222, r: 74, h: 62, low: 0x6f9f7c, high: 0x8b84c0 },
  { x: 126, z: -236, r: 82, h: 54, low: 0x7a9f86, high: 0x9a8bc2 },
  { x: -92, z: -250, r: 62, h: 25, low: 0x8fa3a8, high: 0xa795c4, far: true },
  { x: -168, z: -220, r: 70, h: 30, low: 0x88a59a, high: 0xa08fc0, far: true },
]

/* ---------- sawah bertingkat ---------- */

const LEVELS = 8
const levelY = (i) => 0.5 + i * 1.25
const edge = (i, x) => -44 - i * 8.5 + Math.sin(x * 0.11 + i * 1.3) * 2.2 + Math.sin(x * 0.047 + i * 2.1) * 3.4
const leftOf = (i) => 3 + i * 1.5 + Math.sin(i * 2.3) * 4

function terraces(far) {
  // Tunas padi berbaris.
  const sprouts = tiled(128, 0.16, 0.16, (g, w) => {
    g.fillStyle = '#ffffff'
    g.fillRect(0, 0, w, w)
    for (let y = 8; y < w; y += 16) {
      for (let x = (y % 32) / 4; x < w; x += 11) {
        g.fillStyle = 'rgba(60,110,40,0.42)'
        g.fillRect(x, y, 5, 8)
      }
    }
  })
  const fields = [0xa6d455, 0xd6dc62, 0x9fd6cf, 0x86c152, 0xf0cf6a].map((color) => new THREE.MeshToonMaterial({ map: sprouts, color, gradientMap: steps }))
  for (let i = 0; i < LEVELS; i++) {
    const left = leftOf(i)
    const pts = []
    for (let x = left; x <= 170; x += 3) {
      const curl = 9 * Math.exp(-(x - left) / 5) // ujung kiri membulat ke belakang
      pts.push(new THREE.Vector2(x, -(edge(i, x) - curl)))
    }
    pts.push(new THREE.Vector2(170, -edge(i, 170) + 34), new THREE.Vector2(left + 6, -edge(i, left) + 34))
    const shape = new THREE.Shape(pts)
    const rise = 1.35
    const wall = new THREE.ExtrudeGeometry(shape, { depth: rise, bevelEnabled: false })
    wall.rotateX(-Math.PI / 2)
    const field = flat(new THREE.ShapeGeometry(shape), fields[(i * 2) % 5], levelY(i) + 0.03)
    // Pematang: tepi sedikit lebih tinggi dan lebih gelap daripada petaknya.
    const bank = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.slice(0, -2).map((p) => new THREE.Vector3(p.x, levelY(i) + 0.05, -p.y))), 90, 0.26, 5), 0x5f9a45)
    far.add(mesh(wall, i % 2 ? 0x6a8f45 : 0x7c7a48, 0, levelY(i) - rise, 0), field, bank)
  }
}
// Titik di atas petak ke-i, sedikit di belakang tepinya.
const onLevel = (i, x, back = 3) => [x, levelY(i), edge(i, x) - back]

/* ---------- kampung ---------- */

// Rumah bagonjong kecil: atap sabit yang naik di kedua ujungnya.
function hut(s) {
  const g = new THREE.Group()
  const roof = new THREE.Shape()
  roof.moveTo(-1.9, 1.3)
  roof.quadraticCurveTo(0, 0.35, 1.9, 1.3)
  roof.lineTo(1.35, -0.1)
  roof.lineTo(-1.35, -0.1)
  const top = new THREE.ExtrudeGeometry(roof, { depth: 1.5, bevelEnabled: false, curveSegments: 8 })
  g.add(mesh(new THREE.BoxGeometry(2.3, 1.1, 1.2), 0xa8432f, 0, 0.95, 0), mesh(new THREE.BoxGeometry(2, 0.5, 1), 0x6b3f2a, 0, 0.25, 0), mesh(top, 0x4a332e, 0, 1.5, -0.75))
  for (const x of [-0.6, 0.6]) g.add(mesh(new THREE.BoxGeometry(0.36, 0.5, 0.06), basic(0xffd873), x, 1, 0.62))
  g.scale.setScalar(s)
  return g
}
// Rumah limasan Jawa.
function limasan(s) {
  const g = new THREE.Group()
  const low = mesh(new THREE.ConeGeometry(2, 0.9, 4), 0xa2532f, 0, 1.9, 0)
  const high = mesh(new THREE.ConeGeometry(1.05, 1.1, 4), 0x8c4427, 0, 2.55, 0)
  for (const m of [low, high]) m.geometry.rotateY(Math.PI / 4)
  g.add(mesh(new THREE.BoxGeometry(2.1, 1.5, 1.7), 0x8a5a34, 0, 0.75, 0), low, high, mesh(new THREE.BoxGeometry(0.5, 0.7, 0.06), basic(0xffd873), 0, 0.7, 0.88))
  g.scale.setScalar(s)
  return g
}
// Candi: tubuh batu bertingkat yang meruncing.
function candi(s) {
  const g = new THREE.Group()
  const STONE = [0x9a8c86, 0x857a78, 0xaa9b90]
  let y = 0
  ;[[4.4, 0.8], [3.6, 0.6], [2.7, 2.4], [3, 0.35], [2.3, 1.1], [2.5, 0.25], [1.7, 0.95], [1.9, 0.2], [1.15, 0.8]].forEach(([w, h], i) => {
    g.add(mesh(new THREE.BoxGeometry(w, h, w), STONE[i % 3], 0, y + h / 2, 0))
    y += h
  })
  g.add(cone(0.55, 1.5, STONE[1], 0, y + 0.75, 0, 8), mesh(new THREE.BoxGeometry(0.9, 1.6, 0.1), 0x4a3d3c, 0, 2.2, 1.36))
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(cone(0.28, 1, STONE[2], x, 5, z, 6), cone(0.32, 1.1, STONE[0], x * 1.6, 1.6, z * 1.6, 6))
  g.scale.setScalar(s)
  return g
}

// Pulau kecil berpantai, dengan beberapa pohon kelapa.
function pulau(s) {
  const isle = new THREE.Group()
  const beach = cyl(8, 9, 0.5, 0xf3d9a2, 0, -0.45, 0, 20)
  const green = mesh(new THREE.SphereGeometry(6, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2), 0x5fa552, 0.6, -0.3, 0)
  green.scale.set(1, 0.6, 0.8)
  const knob = mesh(new THREE.SphereGeometry(3.4, 10, 6), 0x7fbf5f, -2, 1.6, 0.8)
  isle.add(beach, green, knob)
  for (const [px, pz, h] of [[-5.5, 2.5, 5], [4.5, 3, 6], [-3, -2, 7], [2, 0, 8]]) {
    const p = palm(h, px * 0.2)
    p.position.set(px, 0, pz)
    isle.add(p)
  }
  isle.scale.setScalar(s)
  return isle
}

// Sisi selatan: langit, kelapa di pantai, dan pulau. Dibuat hanya bila kameranya bisa berputar ke sana.
export function selatan(scene) {
  const g = new THREE.Group()
  sky(g, false)
  const benda = new THREE.Group()
  const taruh = (obj, x, z) => {
    obj.position.set(x, 0, z)
    obj.rotation.y = rand() * 6
    benda.add(obj)
  }
  for (let i = 0; i < 13; i++) {
    const a = -0.95 + (i / 12) * 1.9
    const r = between(28.5, 32)
    taruh(palm(between(4.5, 7.5), between(-1.3, 1.3)), Math.sin(a) * r, Math.cos(a) * r)
  }
  for (const [x, z, s] of [[-70, 95, 1.4], [38, 128, 1.9], [-14, 175, 1.6], [104, 78, 1.3], [-140, 60, 1.8]]) taruh(pulau(s), x, z)
  benda.traverse((o) => (o.castShadow = o.receiveShadow = false))
  g.add(merge(benda))
  scene.add(g)
  return g
}

/* ---------- susunan ---------- */

export function horizon(scene, { reduced, variants }) {
  seed = 11
  sky(scene)
  const far = new THREE.Group()
  const put = (obj, [x, y, z], turn = 0, into = far) => {
    obj.position.set(x, y, z)
    obj.rotation.y = turn
    into.add(obj)
  }

  // Laut bergelombang sampai cakrawala, dengan jalur kilau di bawah matahari.
  const waves = tiled(256, 70, 70, (g, w) => {
    g.fillStyle = '#2f9db4'
    g.fillRect(0, 0, w, w)
    g.lineCap = 'round'
    for (let i = 0; i < 46; i++) {
      g.strokeStyle = ['rgba(120,214,216,0.7)', 'rgba(28,128,158,0.6)', 'rgba(255,214,160,0.75)'][i % 3]
      g.lineWidth = 3
      g.beginPath()
      g.arc(rand() * w, rand() * w, 7 + rand() * 10, 0.2 * Math.PI, 0.8 * Math.PI)
      g.stroke()
    }
  })
  scene.add(flat(new THREE.CircleGeometry(440, 48), basic(0xffffff, { map: waves }), -0.5))
  const sparkle = tiled(256, 1, 5, (g, w, h) => {
    for (let i = 0; i < 190; i++) {
      const y = rand() * h
      const off = (rand() + rand() - 1) * w * 0.42
      g.fillStyle = `rgba(255,${220 + ((rand() * 30) | 0)},160,${between(0.35, 0.95)})`
      g.fillRect(w / 2 + off - 12, y, between(10, 34), 3)
    }
  }, 512)
  const path = flat(new THREE.PlaneGeometry(46, 300), basic(0xffffff, { map: sparkle, transparent: true, fog: false, depthWrite: false }), -0.42, -31, -196)
  path.rotation.z = Math.atan2(34, 232)
  scene.add(path)

  // Daratan: teluk berlekuk di kiri, datar ke arah gunung di kanan.
  const coast = [[-36, -12], [-37, -28], [-31, -42], [-18, -55], [-8, -72], [-2, -95], [-8, -124], [-24, -150], [-38, -178], [-34, -250]]
  const land = (grow) => {
    const s = new THREE.Shape([new THREE.Vector2(280, 8), new THREE.Vector2(280, 250)])
    const pts = coast.map(([x, z]) => new THREE.Vector2(x - grow, -z)).reverse()
    s.lineTo(pts[0].x, pts[0].y)
    s.splineThru(pts.slice(1))
    return new THREE.ShapeGeometry(s, 5)
  }
  far.add(flat(land(3.2), mat(0xf3d9a2), -0.16), flat(land(0), mat(0x86bb58), -0.08))
  const surf = flat(land(4.2), basic(IVORY, { transparent: true, opacity: 0.6, depthWrite: false }), -0.4)
  scene.add(surf)

  terraces(far)
  const hill = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: steps })
  for (const p of PEAKS) put(mesh(peak(p), hill), [p.x, 0, p.z])

  // Pulau kecil di teluk.
  for (const [x, z, s] of [[-58, -72, 1], [-96, -128, 1.7], [-46, -158, 1.3], [-120, -60, 1.5]]) {
    put(pulau(s), [x, 0, z])
  }

  // Kelapa di pantai dan di pematang, pohon di kaki bukit.
  for (let i = 0; i < 22; i++) {
    const [x, z] = coast[1 + (i % 6)]
    put(palm(between(5, 8), between(-1.6, 0.4)), [x + between(1, 9), -0.1, z + between(-7, 7)], rand() * 6)
  }
  for (let i = 0; i < 14; i++) {
    const lv = i % LEVELS
    put(palm(between(4, 6.5), between(-1, 1)), onLevel(lv, leftOf(lv) + between(4, 75), 1), rand() * 6)
  }
  for (let i = 0; i < 34; i++) put(tree(false, 7), [between(-4, 130), 7.5 + rand() * 1.5, between(-130, -119)], rand() * 6)
  for (let i = 0; i < 16; i++) put(tree(i % 4 === 0, 8), [between(2, 60), -0.1, between(-42, -37)], rand() * 6)

  // Kampung di lereng: bagonjong untuk Minang, limasan dan candi untuk Jawa.
  const village = { minang: new THREE.Group(), jawa: new THREE.Group() }
  ;[[1, 16], [1, 34], [2, 24], [3, 14], [3, 46], [4, 30], [5, 20], [6, 38], [6, 58]].forEach(([lv, x], i) => {
    const s = 1.5 + (i % 3) * 0.25
    put(hut(s), onLevel(lv, x, 4), -0.35 + (i % 4) * 0.2, village.minang)
    if (i % 2 === 0) put(limasan(s), onLevel(lv, x, 4), 0.3 - (i % 3) * 0.3, village.jawa)
  })
  for (const [lv, x, s] of [[6, 27, 1.9], [5, 17, 1.25], [5, 38, 1.25]]) put(candi(s), onLevel(lv, x, 6), 0, village.jawa)

  far.traverse((o) => (o.castShadow = o.receiveShadow = false))
  scene.add(merge(far))
  const homes = {}
  for (const id in village) {
    village[id].traverse((o) => (o.castShadow = o.receiveShadow = false))
    homes[id] = merge(village[id])
    scene.add(homes[id])
  }
  variants.push(homes)

  // Air terjun yang mengikuti lekuk bukit terdekat.
  const foam = tiled(64, 1, 2.5, (g, w, h) => {
    g.fillStyle = '#e9fbff'
    g.fillRect(0, 0, w, h)
    for (let i = 0; i < 40; i++) {
      g.fillStyle = i % 2 ? 'rgba(140,205,225,0.8)' : 'rgba(255,255,255,0.9)'
      g.fillRect(rand() * w, rand() * h, between(3, 7), between(20, 60))
    }
  }, 128)
  const p0 = PEAKS[0]
  const fall = new THREE.PlaneGeometry(1, 1, 1, 14)
  const v = fall.attributes.position
  for (let i = 0; i < v.count; i++) {
    const down = 0.5 - v.getY(i)
    const rho = 0.16 + down * 0.6
    const a = Math.PI / 2 + v.getX(i) * (0.13 / (rho + 0.35)) + Math.sin(down * 5) * 0.05
    v.setXYZ(i, p0.x + Math.cos(a) * rho * p0.r, slope(p0, a, rho) + 0.1, p0.z + Math.sin(a) * rho * p0.r + 0.4)
  }
  const cascade = mesh(fall, basic(0xffffff, { map: foam, side: THREE.DoubleSide }))
  scene.add(cascade)

  // Kabut tipis memisahkan lapisan bukit.
  const haze = canvasTexture(8, 64, (g, w, h) => {
    const f = g.createLinearGradient(0, 0, 0, h)
    f.addColorStop(0, 'rgba(255,226,204,0)')
    f.addColorStop(0.62, 'rgba(255,226,204,0.8)')
    f.addColorStop(1, 'rgba(255,226,204,0)')
    g.fillStyle = f
    g.fillRect(0, 0, w, h)
  })
  for (const [y, z, h, opacity] of [[7, -172, 17, 0.75], [10, -121, 9, 0.45]]) {
    scene.add(mesh(new THREE.PlaneGeometry(420, h), basic(0xffffff, { map: haze, transparent: true, opacity, fog: false, depthWrite: false }), 40, y, z))
  }

  // Asap tipis di puncak Marapi dan awan yang berlayar.
  const shade = (geo) => {
    const pos = geo.attributes.position
    const c = new THREE.Color()
    const top = new THREE.Color(0xfff3e0)
    const low = new THREE.Color(0xe3a5b8)
    geo.computeBoundingBox()
    const { min, max } = geo.boundingBox
    geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(pos.count * 3), 3))
    for (let i = 0; i < pos.count; i++) c.lerpColors(low, top, smooth(0.15, 0.75, (pos.getY(i) - min.y) / (max.y - min.y))).toArray(geo.attributes.color.array, i * 3)
    return geo
  }
  const fluff = basic(0xffffff, { vertexColors: true, fog: false })
  const puffy = (list) => {
    const g = new THREE.Group()
    for (const [x, y, r, sy] of list) {
      const puff = mesh(shade(new THREE.SphereGeometry(r, 14, 10)), fluff, x, y, 0)
      puff.scale.set(1, sy, 0.5)
      g.add(puff)
    }
    return merge(g)
  }
  const plume = puffy([[0, 0, 2.4, 0.8], [3.4, 3, 3.4, 0.75], [8, 5.4, 4.4, 0.65], [14, 7, 5, 0.5], [21, 8, 4.4, 0.4]])
  plume.position.set(126, 54, -236)
  scene.add(plume)
  const clouds = Array.from({ length: 5 }, (_, i) => {
    const cloud = puffy(Array.from({ length: 5 }, (_, j) => [(j - 2) * 3.6, 0, between(2.4, 4.4) - Math.abs(j - 2) * 0.6, 0.5]))
    cloud.position.set(0, between(25, 40), -165 - rand() * 30)
    scene.add(cloud)
    return cloud
  })

  // Burung, perahu, dan lampion yang dilepas ke langit.
  const BIRDS = 7
  const wings = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.5, 0.28).translate(0.75, 0, 0), basic(0x5a3a4a, { side: THREE.DoubleSide, fog: false }), BIRDS * 2)
  wings.frustumCulled = false
  scene.add(wings)
  const boats = [[-46, -36], [-34, -92], [-72, -22], [52, -4]].map(([x, z], i) => {
    const boat = new THREE.Group()
    const hull = mesh(new THREE.SphereGeometry(2, 14, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), i % 2 ? RED : 0x8a4a2b, 0, 0.3, 0)
    hull.scale.set(1.7, 0.55, 0.65)
    const sail = new THREE.Shape([new THREE.Vector2(0.15, 0), new THREE.Vector2(2.2, 0.2), new THREE.Vector2(0.15, 3.6)])
    boat.add(hull, cyl(0.08, 0.08, 4.2, 0x6b3f2a, 0, 2.2, 0, 6), mesh(new THREE.ShapeGeometry(sail), doubled(i % 2 ? IVORY : GOLD), 0, 0.7, 0))
    boat.traverse((o) => (o.castShadow = o.receiveShadow = false))
    const whole = merge(boat)
    whole.position.set(x, -0.35, z)
    whole.rotation.y = i * 0.6 - 0.8
    scene.add(whole)
    return whole
  })
  const LAMPS = 16
  const lamps = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.75, 0.52, 1.5, 8), basic(0xffb259, { fog: false }), LAMPS)
  lamps.frustumCulled = false
  scene.add(lamps)
  const spots = Array.from({ length: LAMPS }, (_, i) => [between(-52, 62), rand() * 62, -72 - (i % 4) * 14, between(0.7, 1.3)])
  const dummy = new THREE.Object3D()

  // Dipanggil tiap bingkai. Gerak dimatikan bila pengguna meminta gerak dikurangi.
  return (t) => {
    const s = reduced ? 0 : t
    waves.offset.set(s * 0.01, Math.sin(s * 0.5) * 0.03)
    sparkle.offset.y = s * 0.018
    path.material.opacity = 0.75 + Math.sin(s * 1.7) * 0.2
    surf.position.x = Math.sin(s * 0.8) * 0.5
    foam.offset.y = s * 0.55
    dummy.scale.setScalar(1)
    for (let i = 0; i < BIRDS; i++) {
      dummy.position.set(((i * 9 + 40 + s * 2.2) % 140) - 70, 19 + (i % 3) * 2 + Math.sin(s + i) * 0.5, -105 - (i % 4) * 6)
      const flap = Math.sin(s * 5 + i) * 0.45 + 0.2
      for (const side of [0, 1]) {
        dummy.rotation.z = side ? flap : Math.PI - flap
        dummy.updateMatrix()
        wings.setMatrixAt(i * 2 + side, dummy.matrix)
      }
    }
    wings.instanceMatrix.needsUpdate = true
    boats.forEach((b, i) => {
      b.position.y = -0.35 + Math.sin(s * 1.3 + i * 2) * 0.12
      b.rotation.z = Math.sin(s * 0.9 + i) * 0.04
    })
    clouds.forEach((c, i) => (c.position.x = ((i * 54 + s * 0.6 + 140) % 270) - 135))
    spots.forEach(([x, y, z, k], i) => {
      const up = (y + s * 0.8 * k) % 62
      dummy.position.set(x + Math.sin(s * 0.4 + i) * 1.6, up + 3, z)
      dummy.rotation.z = Math.sin(s * 0.9 + i) * 0.12
      dummy.scale.setScalar(Math.min(1, up / 6, (62 - up) / 8) * k)
      dummy.updateMatrix()
      lamps.setMatrixAt(i, dummy.matrix)
    })
    lamps.instanceMatrix.needsUpdate = true
  }
}
