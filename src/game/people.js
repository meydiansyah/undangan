// Karakter berkepala besar. Semua dibuat di kode, tanpa berkas model.
import { tari, halus } from './tari.js'
import * as THREE from 'three'
import { rambutRiski, hijabNia, kumis } from './mempelai.js'
import { mesh, mat, ball, cyl, cone, capsule, lathe, outlined, merge, steps, hoop } from './toon.js'

const GOLD = 0xf6c453
const CREAM = 0xfff3d6
const SKIN = 0xf5c39a
const HAIR = 0x3a2119
const basic = (color, extra) => new THREE.MeshBasicMaterial({ color, ...extra })
const EYE = basic(0x2a150e)
const GLINT = basic(0xffffff)
const LIP = basic(0xb4493c)

// Mempelai di pelaminan, satu pasang untuk tiap adat. Bajunya baju adat, wajahnya mengikuti foto mereka.
const NIA = { hijab: true, girl: true, salam: true, kulit: 0xf9d2b2, bibir: 0xc4505a, alis: 0.013 }
const RISKI = { kumis: true, salam: true, kulit: 0xe9b48a, bibir: 0xa8604c, alis: 0.022 }
export const COUPLES = {
  minang: {
    bride: { ...NIA, body: '#c21f30', skirt: '#7d1220', sash: GOLD, hat: 'suntiang', extras: ['kalung'] },
    groom: { ...RISKI, body: '#c21f30', legs: 0x5a1216, sash: GOLD, hat: 'saluak', wrap: '#8a1a24', extras: ['kalung', 'keris'] },
  },
  jawa: {
    bride: { ...NIA, body: '#2b2026', skirt: '#6b3f1f', batik: true, sash: GOLD, hat: 'paes', extras: ['kalung', 'tibo'] },
    groom: { ...RISKI, body: '#2b2026', skirt: '#6b3f1f', batik: true, sash: GOLD, hat: 'kuluk', extras: ['melati', 'kerisBelakang'] },
  },
}

// Kain songket: warna dasar dengan tabur belah ketupat dan pucuk rebung emas di tepi bawah.
const cloths = new Map()
export function songket(base) {
  if (!cloths.has(base)) {
    const c = document.createElement('canvas')
    c.width = c.height = 256
    const g = c.getContext('2d')
    g.fillStyle = new THREE.Color(base).getStyle() // menerima 0xrrggbb maupun '#rrggbb'
    g.fillRect(0, 0, 256, 256)
    g.fillStyle = '#f2c14e'
    const diamond = (x, y, r) => {
      g.beginPath()
      g.moveTo(x, y - r)
      g.lineTo(x + r, y)
      g.lineTo(x, y + r)
      g.lineTo(x - r, y)
      g.fill()
    }
    for (let y = 0; y < 4; y++) for (let x = 0; x < 9; x++) diamond(x * 32 + (y % 2) * 16, 30 + y * 44, 4)
    for (let x = 0; x <= 256; x += 32) {
      g.beginPath()
      g.moveTo(x - 14, 232)
      g.lineTo(x, 196)
      g.lineTo(x + 14, 232)
      g.fill()
    }
    g.fillRect(0, 236, 256, 8)
    const map = new THREE.CanvasTexture(c)
    map.colorSpace = THREE.SRGBColorSpace
    map.wrapS = THREE.RepeatWrapping
    map.anisotropy = 4
    cloths.set(base, new THREE.MeshToonMaterial({ map, gradientMap: steps }))
  }
  return cloths.get(base)
}

// Kain batik kawung: empat kelopak mengelilingi satu titik, warna sogan.
export function batik(base) {
  const key = `batik${base}`
  if (!cloths.has(key)) {
    const c = document.createElement('canvas')
    c.width = c.height = 256
    const g = c.getContext('2d')
    g.fillStyle = base
    g.fillRect(0, 0, 256, 256)
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 8; x++) {
        g.save()
        g.translate(x * 32 + 16, y * 64 + 32)
        g.scale(1, 2) // kain melingkari badan, jadi arah tegak direntangkan
        for (let k = 0; k < 4; k++) {
          g.rotate(Math.PI / 2)
          g.fillStyle = '#f0d9a8'
          g.beginPath()
          g.ellipse(9, 0, 6.5, 4.2, 0, 0, Math.PI * 2)
          g.fill()
          g.fillStyle = base
          g.fillRect(5, -0.6, 8, 1.2)
        }
        g.fillStyle = '#e0a94a'
        g.fillRect(-1.5, -1.5, 3, 3)
        g.restore()
      }
    }
    const map = new THREE.CanvasTexture(c)
    map.colorSpace = THREE.SRGBColorSpace
    map.wrapS = map.wrapT = THREE.RepeatWrapping
    map.anisotropy = 4
    cloths.set(key, new THREE.MeshToonMaterial({ map, gradientMap: steps }))
  }
  return cloths.get(key)
}

// Rona pipi: merah muda di tengah, memudar ke warna kulit di tepinya.
function blush(warna) {
  const geo = new THREE.CircleGeometry(1, 16).scale(0.11, 0.085, 1)
  const kulit = new THREE.Color(warna)
  const rona = new THREE.Color(0xec6c60).lerp(kulit, 0.3)
  const { count } = geo.attributes.position
  geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(Array.from({ length: count }, (_, i) => (i ? kulit : rona).toArray()).flat()), 3))
  return geo
}

// Lengkung tipis untuk alis, mulut, dan kumis.
const curve = (points, r, material) =>
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), 8, r, 5), material)

// Titik di permukaan kepala (jari-jari R) pada posisi x, y.
const R = 0.56
const onFace = (x, y, lift = 0) => [x, y, Math.sqrt(Math.max(0, R * R - x * x - y * y)) + lift]

// Rambut: tempurung di atas dan belakang kepala, wajah tetap terbuka.
function hair(color, girl) {
  const g = new THREE.Group()
  g.add(mesh(new THREE.SphereGeometry(0.6, 24, 12, 0, Math.PI * 2, 0, 0.92), color))
  g.add(mesh(new THREE.SphereGeometry(0.597, 24, 12, Math.PI * 0.93, Math.PI * 1.14, 0.8, girl ? 1.5 : 1.25), color))
  // Poni: beberapa jambul lonjong di dahi.
  for (const [x, tilt] of [[-0.25, 0.5], [-0.04, 0.35], [0.18, -0.4]]) {
    const tuft = ball(0.17, color, ...onFace(x, 0.36, -0.03))
    tuft.scale.set(1.35, 0.62, 0.55)
    tuft.rotation.z = tilt
    g.add(tuft)
  }
  return g
}

// Lempeng emas tipis dari sebuah bentuk datar, dengan tepi sedikit miring supaya menangkap cahaya.
export const plate = (shape, depth = 0.02) =>
  new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 1, curveSegments: 5 })

// Daun runcing, pangkal di titik nol dan ujung ke atas.
function leafShape(len, w) {
  const s = new THREE.Shape()
  s.moveTo(0, 0)
  s.bezierCurveTo(w, len * 0.25, w * 0.8, len * 0.65, 0, len)
  s.bezierCurveTo(-w * 0.8, len * 0.65, -w, len * 0.25, 0, 0)
  return s
}

// Bunga pipih berkelopak.
export function flowerShape(petals, r) {
  const s = new THREE.Shape()
  const n = petals * 6
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2
    const d = r * (0.58 + 0.42 * Math.abs(Math.cos((a * petals) / 2)))
    s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * d, Math.cos(a) * d)
  }
  return s
}

// Suntiang anak daro: kipas emas bertingkat dari daun dan bunga pipih, juntai (kote-kote) di kedua sisi wajah.
function suntiang() {
  const g = new THREE.Group()
  const DEEP = 0xcf8f2c
  const PALE = 0xffe49a
  const CY = 0.12 // pusat kipas pada kepala
  const at = (geo, color, a, r, z, tilt = 0) => {
    const m = mesh(geo, color, Math.sin(a) * r, CY + Math.cos(a) * r, z)
    m.rotation.set(tilt, 0, -a, 'ZXY')
    g.add(m)
  }
  const row = (n, spread, fn) => {
    for (let i = 0; i < n; i++) fn((i / (n - 1) - 0.5) * 2 * spread, i)
  }

  // Alas kipas.
  const fan = new THREE.Shape()
  const SPREAD = 1.42
  fan.absarc(0, 0, 0.98, Math.PI / 2 - SPREAD, Math.PI / 2 + SPREAD, false)
  fan.absarc(0, 0, 0.5, Math.PI / 2 + SPREAD, Math.PI / 2 - SPREAD, true)
  g.add(mesh(plate(fan, 0.03), DEEP, 0, CY, -0.1))

  // Dari belakang ke depan: daun panjang, daun pendek, bunga besar, daun dalam, bunga kecil.
  const long = plate(leafShape(0.42, 0.07))
  const short = plate(leafShape(0.27, 0.075))
  row(23, SPREAD, (a, i) => at(i % 2 ? short : long, i % 2 ? PALE : GOLD, a, 0.92, -0.09, -0.12))
  const big = plate(flowerShape(6, 0.125))
  const heart = plate(flowerShape(4, 0.045), 0.012)
  row(13, 1.32, (a) => {
    at(big, GOLD, a, 0.88, -0.02)
    at(heart, 0xc8283a, a, 0.88, 0.02)
  })
  const inner = plate(leafShape(0.2, 0.06))
  row(17, 1.36, (a, i) => at(inner, i % 2 ? DEEP : PALE, a, 0.62, 0.02, 0.1))
  const small = plate(flowerShape(5, 0.085))
  row(13, 1.3, (a, i) => {
    at(small, i % 2 ? PALE : GOLD, a, 0.6, 0.1)
    at(heart, 0xc8283a, a, 0.6, 0.135)
  })

  // Laca: mahkota kecil bergerigi di atas dahi.
  const tooth = plate(leafShape(0.17, 0.055))
  row(9, 0.75, (a, i) => {
    const m = mesh(tooth, i % 2 ? PALE : GOLD, Math.sin(a) * 0.57, 0.34, Math.cos(a) * 0.5)
    m.rotation.y = a
    g.add(m)
  })
  const band = hoop(0.565, 0.028, GOLD, 0, 0.34, 0)
  band.rotation.x = Math.PI / 2
  g.add(band)

  // Kote-kote: untaian daun kecil yang menjuntai.
  const drop = plate(leafShape(0.15, 0.045), 0.012)
  for (const s of [-1, 1]) {
    for (const [x, z, n] of [[0.6, 0.16, 5], [0.7, 0.06, 4]]) {
      for (let i = 0; i < n; i++) {
        const m = mesh(drop, i % 2 ? PALE : GOLD, x * s, 0.06 - i * 0.125, z)
        m.rotation.set(0, 0.35 * s, Math.PI)
        g.add(m)
      }
    }
  }
  return merge(g) // seratusan lempeng digabung supaya ringan
}

function hat(type, spec) {
  const g = new THREE.Group()
  if (type === 'rambut') g.add(hair(HAIR))
  else if (type === 'destar') {
    g.add(hair(HAIR))
    const wrap = outlined(lathe([[0.585, 0.27], [0.59, 0.36], [0.5, 0.52], [0.3, 0.62], [0.001, 0.65]], songket('#b92b30')))
    g.add(wrap, hoop(0.585, 0.028, GOLD, 0, 0.29, 0))
    wrap.parent.children.at(-1).rotation.x = Math.PI / 2
    const tip = outlined(lathe([[0.001, 0], [0.19, 0.05], [0.14, 0.24], [0.05, 0.44], [0.001, 0.52]], songket('#b92b30')))
    tip.position.set(0.18, 0.5, 0)
    tip.rotation.z = -0.55
    g.add(tip)
  } else if (type === 'blangkon') {
    g.add(hair(HAIR))
    g.add(outlined(lathe([[0.59, 0.26], [0.595, 0.4], [0.5, 0.56], [0.001, 0.64]], songket('#6b3f1f'))))
    const band = hoop(0.59, 0.03, 0x3f2413, 0, 0.28, 0)
    band.rotation.x = Math.PI / 2
    g.add(band, outlined(ball(0.19, 0x6b3f1f, 0, 0.2, -0.6)))
  } else if (type === 'sanggul') {
    g.add(hair(HAIR, true), outlined(ball(0.31, HAIR, 0, 0.02, -0.7)))
    const ring = hoop(0.22, 0.03, GOLD, 0, 0.02, -0.93)
    g.add(ring, ball(0.07, GOLD, 0, 0.02, -1))
    // Bunga melati di sisi kepala.
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2
      g.add(ball(0.055, CREAM, 0.52 + Math.cos(a) * 0.02, 0.22 + Math.sin(a) * 0.07, 0.2 + Math.cos(a) * 0.07))
    }
    g.add(ball(0.05, GOLD, 0.56, 0.22, 0.2))
  } else if (type === 'saluak') {
    // Saluak marapulai: lilitan songket dengan lipatan berdiri di depan.
    g.add(rambutRiski())
    g.add(outlined(lathe([[0.59, 0.25], [0.61, 0.38], [0.6, 0.5], [0.42, 0.6], [0.001, 0.63]], songket('#c21f30'))))
    const band = hoop(0.595, 0.045, GOLD, 0, 0.28, 0)
    band.rotation.x = Math.PI / 2
    g.add(band)
    for (let i = 0; i < 9; i++) {
      const a = (i / 8 - 0.5) * 1.9
      const fold = capsule(0.07, 0.34 - Math.abs(i - 4) * 0.035, i % 2 ? 0xd9303f : GOLD, Math.sin(a) * 0.56, 0.6, Math.cos(a) * 0.5)
      fold.rotation.set(0.1, 0, -a * 0.45)
      g.add(fold)
    }
    g.add(ball(0.08, 0xd9303f, 0, 0.42, 0.6))
  } else if (type === 'kuluk') {
    // Kuluk kanigaran: mahkota tinggi hitam emas, dengan sumping di atas telinga.
    g.add(rambutRiski())
    g.add(outlined(lathe([[0.55, 0.27], [0.56, 0.36], [0.46, 0.84], [0.4, 0.9], [0.001, 0.92]], songket('#2b2026'))))
    for (const [r, y] of [[0.56, 0.31], [0.465, 0.84]]) {
      const band = hoop(r, 0.035, GOLD, 0, y, 0)
      band.rotation.x = Math.PI / 2
      g.add(band)
    }
    g.add(ball(0.07, GOLD, 0, 0.97, 0), ball(0.075, GOLD, 0, 0.5, 0.52))
    for (const s of [-1, 1]) {
      g.add(ball(0.08, GOLD, 0.57 * s, 0.13, 0.1), capsule(0.035, 0.16, GOLD, 0.6 * s, 0.26, 0.06))
      for (let i = 0; i < 3; i++) g.add(ball(0.04, CREAM, 0.6 * s, -0.16 - i * 0.075, 0.08))
    }
  } else {
    // Kerudung membungkus kepala lalu jatuh ke bahu.
    const cloth = songket({ suntiang: '#b01e30', paes: '#f1dfba', kerudung: '#6fa79a' }[type] ?? '#a82a48')
    if (spec.hijab) g.add(...hijabNia(cloth))
    else {
      g.add(mesh(new THREE.SphereGeometry(0.61, 24, 12, 0, Math.PI * 2, 0, 0.98), cloth))
      g.add(mesh(new THREE.SphereGeometry(0.607, 24, 12, Math.PI * 0.91, Math.PI * 1.18, 0.85, 1.55), cloth))
    }
    const drape = outlined(lathe([[0.56, -0.66], [0.5, -0.5], [0.42, -0.28], [0.34, -0.12]], cloth))
    drape.scale.z = 0.72
    drape.position.z = -0.14
    drape.material.side = THREE.DoubleSide
    g.add(drape)
    if (type === 'tikuluak') {
      for (const s of [-1, 1]) {
        // Gonjong: tanduk kain yang melengkung naik ke ujung.
        const path = new THREE.CatmullRomCurve3(
          [[0.1, 0.5, 0], [0.48, 0.58, -0.02], [0.82, 0.7, -0.04], [1.02, 0.98, -0.05]].map(([x, y, z]) => new THREE.Vector3(x * s, y, z)),
        )
        for (let i = 0; i <= 18; i++) {
          const t = i / 18
          const p = path.getPoint(t)
          g.add(ball(0.19 * (1 - t * 0.85), i % 5 === 4 ? CREAM : GOLD, p.x, p.y, p.z))
        }
      }
      const front = ball(0.3, GOLD, 0, 0.53, 0)
      front.scale.set(1.3, 0.55, 0.9)
      g.add(front)
    } else if (type === 'paes') {
      // Paes: lekuk hitam bertepi emas di dahi, penunggul di tengah paling besar.
      for (const [x, y, r] of [[-0.35, 0.24, 0.075], [-0.19, 0.29, 0.09], [0, 0.29, 0.13], [0.19, 0.29, 0.09], [0.35, 0.24, 0.075]]) {
        const rim = ball(r + 0.022, GOLD, ...onFace(x, y, -0.005))
        const leaf = ball(r, 0x1f1512, ...onFace(x, y, 0.012))
        for (const m of [rim, leaf]) {
          m.scale.set(0.95, 1.25, 0.35)
          m.lookAt(m.position.clone().multiplyScalar(2))
        }
        g.add(rim, leaf)
      }
      const crown = hoop(0.53, 0.045, GOLD, 0, 0.36, 0)
      crown.rotation.x = Math.PI / 2 - 0.12
      g.add(crown)
      for (let i = 0; i < 7; i++) g.add(ball(0.055, i % 2 ? CREAM : 0xe8566f, Math.sin((i - 3) * 0.3) * 0.55, 0.46, Math.cos((i - 3) * 0.3) * 0.5))
      // Cunduk mentul: kembang goyang emas di puncak kepala.
      for (let i = 0; i < 7; i++) {
        const a = (i / 6 - 0.5) * 1.7
        const len = 0.42 - Math.abs(i - 3) * 0.04
        const x = Math.sin(a) * 0.5
        const y = 0.12 + Math.cos(a) * 0.5
        const stem = capsule(0.018, len, GOLD, x + Math.sin(a) * len * 0.5, y + Math.cos(a) * len * 0.5, -0.04)
        stem.rotation.z = -a
        const fx = x + Math.sin(a) * (len + 0.06)
        const fy = y + Math.cos(a) * (len + 0.06)
        g.add(stem, ball(0.06, 0xe8566f, fx, fy, 0.03))
        for (let k = 0; k < 5; k++) g.add(ball(0.048, GOLD, fx + Math.cos(k * 1.257) * 0.08, fy + Math.sin(k * 1.257) * 0.08, -0.04))
      }
      for (const s of [-1, 1]) g.add(ball(0.07, GOLD, 0.58 * s, -0.06, 0.16), ball(0.045, GOLD, 0.58 * s, -0.18, 0.18))
    } else if (type === 'suntiang') {
      g.add(suntiang())
    }
  }
  return g
}

function face(spec) {
  const g = new THREE.Group()
  const eyes = []
  for (const s of [-1, 1]) {
    const eye = new THREE.Group()
    eye.position.set(...onFace(0.2 * s, -0.03, -0.015))
    eye.rotation.y = 0.36 * s
    const iris = ball(0.085, EYE, 0, 0, 0)
    iris.scale.set(0.95, 1.28, 0.42)
    eye.add(iris, ball(0.028, GLINT, 0.028, 0.042, 0.036), ball(0.013, GLINT, -0.026, -0.04, 0.038))
    if (spec.girl) eye.add(curve([[0.05 * s, 0.085, 0.02], [0.12 * s, 0.12, 0.005]], 0.012, EYE))
    g.add(eye)
    eyes.push(eye)
    g.add(curve([onFace(0.11 * s, 0.14, 0.012), onFace(0.2 * s, 0.17, 0.012), onFace(0.29 * s, 0.135, 0.012)], spec.alis ?? 0.016, mat(HAIR)))
    const cheek = mesh(blush(spec.kulit ?? SKIN), SKIN, ...onFace(0.33 * s, -0.19, 0.014))
    cheek.lookAt(cheek.position.clone().multiplyScalar(2))
    g.add(cheek)
  }
  const nose = ball(0.04, 0xeeac85, ...onFace(0, -0.11, 0.004))
  nose.scale.z = 0.7
  g.add(nose)
  if (spec.bibir) {
    // Senyum lebar yang memperlihatkan gigi.
    const bibir = new THREE.Shape()
    bibir.moveTo(-0.135, 0.03)
    bibir.quadraticCurveTo(0, -0.012, 0.135, 0.03)
    bibir.quadraticCurveTo(0, -0.15, -0.135, 0.03)
    const gigi = new THREE.Mesh(new THREE.ShapeGeometry(bibir, 8), GLINT)
    gigi.position.set(...onFace(0, -0.24, 0.022))
    gigi.rotation.x = 0.42
    g.add(gigi, curve([onFace(-0.14, -0.21, 0.014), onFace(0, -0.253, 0.02), onFace(0.14, -0.21, 0.014)], 0.01, mat(spec.bibir)))
    g.add(curve([onFace(-0.14, -0.21, 0.014), onFace(-0.08, -0.29, 0.02), onFace(0, -0.318, 0.022), onFace(0.08, -0.29, 0.02), onFace(0.14, -0.21, 0.014)], 0.013, mat(spec.bibir)))
  } else g.add(curve([onFace(-0.1, -0.21, 0.012), onFace(0, -0.265, 0.014), onFace(0.1, -0.21, 0.012)], 0.019, LIP))
  if (spec.kumis) g.add(...kumis(curve, onFace))
  return { g, eyes }
}

// Perhiasan mempelai: butir-butir yang mengikuti lengkung dada.
function adorn(rig, extras) {
  const chest = (x, y) => {
    const r = y > 1.12 ? 0.31 - (y - 1.12) * 0.67 : 0.31 + (1.12 - y) * 0.2
    return [x, y, Math.sqrt(Math.max(0, r * r - x * x)) + 0.02]
  }
  const strand = (drop, n, r, colors) => {
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * 2 - 1
      rig.add(ball(r, colors[i % colors.length], ...chest(a * 0.22, 1.18 - drop * (1 - a * a))))
    }
  }
  if (extras.includes('kalung')) {
    strand(0.1, 8, 0.032, [GOLD])
    strand(0.22, 10, 0.036, [GOLD, 0xe8566f])
  }
  if (extras.includes('melati')) {
    strand(0.36, 20, 0.034, [CREAM])
    rig.add(ball(0.06, 0xe8566f, ...chest(0, 0.8)))
  }
  if (extras.includes('tibo')) {
    // Tibo dodo: rangkaian melati dari sanggul jatuh ke dada.
    for (let i = 0; i < 15; i++) {
      const t = i / 14
      rig.add(ball(0.042, CREAM, 0.57 - t * 0.27, 1.66 - t * 0.86, 0.14 + Math.sin(t * Math.PI * 0.6) * 0.26))
    }
    rig.add(ball(0.065, 0xe8566f, 0.3, 0.76, 0.38))
  }
  const keris = (x, y, z, tilt) => {
    const g = new THREE.Group()
    g.add(capsule(0.045, 0.42, 0x6b3f1f, 0, 0, 0), capsule(0.05, 0.1, GOLD, 0, 0.32, 0), ball(0.065, GOLD, 0.02, 0.44, 0))
    g.position.set(x, y, z)
    g.rotation.z = tilt
    rig.add(g)
  }
  if (extras.includes('keris')) keris(0.1, 0.72, 0.43, -0.8)
  if (extras.includes('kerisBelakang')) keris(0.05, 0.9, -0.42, -0.6)
}

const shade = new THREE.MeshBasicMaterial({ color: 0x2f4a1e, transparent: true, opacity: 0.3, depthWrite: false })
// Bayangan bulat semua tokoh digambar sekaligus.
const bulat = []
export function bayanganTokoh(scene) {
  const MOST = 40
  bulat.length = 0
  const inst = new THREE.InstancedMesh(new THREE.CircleGeometry(0.62, 20).rotateX(-Math.PI / 2), shade, MOST)
  inst.frustumCulled = false
  scene.add(inst)
  return () => {
    let n = 0
    for (const b of bulat) {
      let o = b
      while (o && o.visible) o = o.parent
      if (o || n === MOST) continue // ia atau kelompoknya sedang disembunyikan
      b.updateWorldMatrix(true, false)
      inst.setMatrixAt(n++, b.matrixWorld)
    }
    inst.count = n
    inst.instanceMatrix.needsUpdate = true
  }
}

// Menari pada fase w. Dipanggil setelah walk(). k = 0 diam, 1 menari penuh; sisi -1 = gerak cermin.
export function sway(person, w, k, gaya, sisi = 1) {
  const { rig, head, arms, legs, blob } = person.userData
  const u = person.userData
  const goal = tari(gaya, w)
  // Sikapnya mengejar sasaran, jadi pindah gerak di tengah jalan pun tetap luwes.
  u.pose ??= [...goal.pose, 0]
  const pose = u.pose
  goal.pose.forEach((v, n) => (pose[n] += (v - pose[n]) * 0.25))
  pose[16] += Math.atan2(Math.sin(goal.spin - pose[16]), Math.cos(goal.spin - pose[16])) * 0.25
  // Putaran penuh dihitung kembali dari nol, supaya badan tidak berputar balik saat tariannya usai.
  if (k > 0.97) pose[16] = Math.atan2(Math.sin(pose[16]), Math.cos(pose[16]))
  const spin = pose[16]
  const [kiri, kiriMaju, kanan, kananMaju, kakiKiri, kakiKanan, buka, x, y, putar, miring, bungkuk, angguk, toleh, telengan, geser] = pose
  const lengan = [[kiri, kiriMaju], [kanan, kananMaju]]
  const kaki = [kakiKiri, kakiKanan]
  for (const i of [0, 1]) {
    const s = i ? 1 : -1
    const n = sisi > 0 ? i : 1 - i
    arms[i].rotation.x += (lengan[n][1] - arms[i].rotation.x) * k
    arms[i].rotation.z += (s * lengan[n][0] - arms[i].rotation.z) * k
    legs[i].rotation.x += (kaki[n] - legs[i].rotation.x) * k
    legs[i].rotation.z = s * buka * k
  }
  rig.position.x = blob.position.x = x * sisi * k
  rig.position.y += y * k
  rig.rotation.x += bungkuk * k
  rig.rotation.y = (putar + spin) * sisi * k
  rig.rotation.z += miring * sisi * k
  head.rotation.set(angguk * k, toleh * sisi * k, head.rotation.z + telengan * sisi * k)
  head.position.x = geser * sisi * k
}

// Tangan kanan meraih sebuah titik di depan badan (satuan badan). Lengannya memanjang sedikit supaya sampai.
export function raih(person, x, y, z, k) {
  const arm = person.userData.arms[0]
  const dx = x + 0.31
  const dy = y - 1.12
  const len = Math.hypot(dx, dy, z)
  arm.rotation.x += (-Math.atan2(z, -dy) - arm.rotation.x) * k
  arm.rotation.z += (Math.asin(dx / len) - arm.rotation.z) * k
  arm.scale.y = 1 + (len / 0.47 - 1) * k
}

// Satu sisi jabat tangan pada detik t: tangan bertemu di tengah, digoyang, lalu ditaruh di dada sambil menunduk.
export const LAMA_SALAMAN = 3.3
export function berjabat(person, gap, t) {
  const antara = (a, b) => halus(Math.min(1, Math.max(0, (t - a) / (b - a))))
  const size = person.scale.y
  const dada = antara(1.9, 2.25)
  const goyang = Math.sin(Math.max(0, t - 0.45) * 13) * 0.07 * (1 - dada)
  const campur = (a, b) => a + (b - a) * dada
  const k = antara(0, 0.4) * (1 - antara(2.9, LAMA_SALAMAN))
  raih(person, campur(0, -0.04), campur((0.95 + goyang) / size, 1), campur(gap / 2 / size, 0.4), k)
  const { rig, head } = person.userData
  rig.rotation.x += 0.13 * dada * k
  head.rotation.x += 0.18 * dada * k
}

// Tinggi sekitar 2.3 satuan, menghadap +z. walk() menggerakkan kaki, tangan, dan kedipan.
export function makePerson(spec) {
  const root = new THREE.Group()
  const rig = new THREE.Group()
  root.add(rig)

  const legs = [-1, 1].map((s) => {
    const pivot = new THREE.Group()
    pivot.position.set(0.16 * s, 0.56, 0)
    pivot.add(outlined(capsule(0.11, 0.22, spec.legs ?? SKIN, 0, -0.24, 0)))
    const shoe = outlined(ball(0.15, HAIR, 0, -0.45, 0.06))
    shoe.scale.set(0.95, 0.68, 1.4)
    pivot.add(shoe)
    rig.add(pivot)
    return pivot
  })

  const kulit = spec.kulit ?? SKIN
  const cloth = spec.print ? batik(spec.body) : songket(spec.body)
  const lower = spec.batik ? batik(spec.skirt) : spec.skirt && songket(spec.skirt)
  // Sampiang: songket pendek yang dililitkan di atas celana.
  if (spec.wrap) rig.add(outlined(lathe([[0.4, 0.46], [0.405, 0.6], [0.39, 0.76]], songket(spec.wrap))))
  if (spec.skirt) rig.add(outlined(lathe([[0.001, 0.17], [0.5, 0.18], [0.47, 0.34], [0.37, 0.6], [0.3, 0.86]], lower)))
  // Baju: bahu membulat, sedikit melebar di bawah.
  rig.add(outlined(lathe([[0.001, 0.64], [0.4, 0.65], [0.385, 0.76], [0.33, 0.96], [0.31, 1.12], [0.23, 1.24], [0.001, 1.28]], cloth)))
  const sash = outlined(lathe([[0.37, 0.7], [0.388, 0.76], [0.368, 0.84]], spec.sash))
  rig.add(sash)
  // Simpul selendang di belakang, supaya punggung tidak polos.
  for (const s of [-1, 1]) {
    const tail = capsule(0.055, 0.22, spec.sash, 0.08 * s, 0.6, -0.4)
    tail.rotation.set(0.25, 0, 0.28 * s)
    rig.add(tail)
  }
  rig.add(ball(0.09, spec.sash, 0, 0.77, -0.39))
  const collar = hoop(0.2, 0.035, GOLD, 0, 1.22, 0.01)
  collar.rotation.x = Math.PI / 2 + 0.15
  rig.add(collar)
  for (const [y, z] of [[1.08, 0.325], [0.95, 0.338]]) rig.add(ball(0.035, GOLD, 0, y, z))

  adorn(rig, spec.extras ?? [])

  const arms = [-1, 1].map((s) => {
    const pivot = new THREE.Group()
    pivot.position.set(0.31 * s, 1.12, 0)
    pivot.add(outlined(lathe([[0.001, -0.4], [0.125, -0.38], [0.11, -0.2], [0.085, 0], [0.001, 0.06]], cloth)))
    const cuff = hoop(0.105, 0.028, GOLD, 0, -0.37, 0)
    cuff.rotation.x = Math.PI / 2
    const hand = outlined(ball(0.105, kulit, 0, -0.47, 0))
    hand.scale.set(0.9, 1.1, 0.9)
    pivot.add(cuff, hand)
    rig.add(pivot)
    return pivot
  })

  const head = new THREE.Group()
  head.position.y = 1.76
  const skull = outlined(ball(R, kulit, 0, 0, 0))
  const { g: features, eyes } = face(spec)
  head.add(skull, features, hat(spec.hat, spec))
  if (!spec.girl) for (const s of [-1, 1]) head.add(outlined(ball(0.11, kulit, 0.55 * s, -0.05, 0)))
  rig.add(head)

  // Seluruh badan digabung per bahan. Wajah pendukung tidak perlu berkedip.
  root.traverse((o) => (o.castShadow = false)) // bayangan sungguhan hanya untuk benda diam
  const tulang = [rig, head, ...legs, ...arms, ...(spec.lite ? [] : eyes)]
  const badan = merge(rig, tulang, [1.5, 2.6])
  const lama = []
  rig.traverse((o) => o.isMesh && lama.push(o))
  lama.forEach((o) => o.removeFromParent())
  root.add(badan)
  // Bayangan bulat di tanah.
  const blob = new THREE.Object3D()
  blob.position.y = 0.05
  root.add(blob)
  bulat.push(blob)
  Object.assign(root.userData, { rig, head, legs, arms, blob, lean: 0, lift: 0, squash: 0 })
  root.userData.greet = spec.salam ? 1 : 0 // 1 = salam, kedua tangan bertemu di depan dada

  // phase bertambah saat berjalan; amount 0 = diam.
  root.userData.walk = (phase, amount, time = 0) => {
    const s = Math.sin(phase) * 0.75 * amount
    // Sikap tari terakhir dihapus dulu.
    legs[0].rotation.set(s, 0, 0)
    legs[1].rotation.set(-s, 0, 0)
    rig.position.x = blob.position.x = rig.rotation.y = head.position.x = 0
    arms[0].scale.y = 1
    const hello = root.userData.greet
    const rest = (-1.2 - Math.sin(time * 1.4) * 0.05) * hello
    const swing = s * 0.9 * (1 - hello)
    arms[0].rotation.set(rest - swing, 0, -0.42 + 0.98 * hello)
    arms[1].rotation.set(rest + swing, 0, 0.42 - 0.98 * hello)
    const { lean, lift, squash } = root.userData
    rig.position.y = Math.abs(Math.cos(phase)) * 0.09 * amount + Math.sin(time * 2.2) * 0.012 + lift
    rig.rotation.z = Math.sin(phase) * 0.04 * amount + lean
    rig.scale.set(1 - squash * 0.5, 1 + squash, 1 - squash * 0.5) // memipih saat mendarat, memanjang saat melompat
    rig.rotation.x = 0.07 * amount // sedikit condong saat melangkah
    head.rotation.set(0, 0, Math.sin(time * 1.1) * 0.035 * (1 - amount))
    const blink = time % 3.6 > 3.46 ? 0.12 : 1
    eyes[0].scale.y = eyes[1].scale.y = blink
  }
  return root
}
