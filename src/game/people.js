// Karakter berkepala besar. Semua dibuat di kode, tanpa berkas model.
import { tari, halus } from './tari.js'
import * as THREE from 'three'
import { rambutRiski, hijabNia, kumis } from './mempelai.js'
import { mesh, mat, ball, cyl, cone, capsule, lathe, outlined, merge, steps, hoop } from './toon.js'

const GOLD = 0xf6c453
const CREAM = 0xfff3d6
const SKIN = 0xf5c39a
const RAMBUT = 0x3a2119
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

// Warna corak yang terbaca di atas kain: krem di kain gelap, cokelat di kain terang.
const tinta = (base) => {
  const { r, g, b } = new THREE.Color(base)
  return r * 0.3 + g * 0.6 + b * 0.1 > 0.42 ? '#8a4a2b' : '#f0d9a8'
}
// Corak yang dilukis pada kain 256 x 256. Kain melingkari badan, jadi arah tegaknya direntangkan dan tepi kiri-kanannya bersambung.
const LUKIS = {
  parang(g, warna) {
    for (let x = -256; x < 512; x += 32) {
      g.strokeStyle = warna
      g.lineWidth = 3
      g.beginPath()
      g.moveTo(x, 256)
      g.lineTo(x + 128, 0)
      g.stroke()
      g.fillStyle = warna
      for (let k = 0; k < 8; k++) {
        g.beginPath()
        g.ellipse(x + 24 + k * 16, 240 - k * 32, 4, 13, -0.35, 0, Math.PI * 2)
        g.fill()
      }
    }
  },
  lurik(g, warna) {
    for (let x = 0; x < 256; x += 32) {
      g.fillStyle = warna
      g.fillRect(x + 4, 0, 5, 256)
      g.fillRect(x + 12, 0, 2, 256)
      g.fillStyle = '#e0a94a'
      g.fillRect(x + 22, 0, 2, 256)
    }
  },
  bunga(g, warna) {
    for (let y = 0; y < 5; y++) for (let x = 0; x < 6; x++) {
      g.save()
      g.translate(((x + (y % 2) / 2) * 256) / 6 + 10, y * 52 + 26)
      g.scale(1, 1.8)
      g.fillStyle = warna
      for (let k = 0; k < 5; k++) {
        g.beginPath()
        g.arc(Math.sin(k * 1.257) * 5, Math.cos(k * 1.257) * 5, 3.8, 0, Math.PI * 2)
        g.fill()
      }
      g.fillStyle = '#e0a94a'
      g.beginPath()
      g.arc(0, 0, 2.8, 0, Math.PI * 2)
      g.fill()
      g.restore()
    }
  },
}
// ponytail: kain yang pernah dicoba tetap tersimpan (sekitar 350 KB masing-masing); buang yang lama bila pilihannya bertambah banyak.
function bahan(warna, corak) {
  if (corak === 'polos') return warna
  if (corak === 'songket') return songket(warna)
  if (corak === 'kawung') return batik(warna)
  const key = corak + warna
  if (!cloths.has(key)) {
    const c = document.createElement('canvas')
    c.width = c.height = 256
    const g = c.getContext('2d')
    g.fillStyle = warna
    g.fillRect(0, 0, 256, 256)
    LUKIS[corak](g, tinta(warna))
    const map = new THREE.CanvasTexture(c)
    map.colorSpace = THREE.SRGBColorSpace
    map.anisotropy = 4
    cloths.set(key, new THREE.MeshToonMaterial({ map, gradientMap: steps }))
  }
  return cloths.get(key)
}

// Kain batik kawung: empat kelopak mengelilingi satu titik, warna sogan.
export function batik(base) {
  const key = `batik${base}`
  const corak = tinta(base)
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
          g.fillStyle = corak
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
const curve = (points, r, material) => {
  const garis = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)))
  garis.arcLengthDivisions = 32 // lengkungnya pendek; bawaannya 200
  return mesh(new THREE.TubeGeometry(garis, 8, r, 5), material)
}

// Titik di permukaan kepala (jari-jari R) pada posisi x, y.
const R = 0.56
const onFace = (x, y, lift = 0) => [x, y, Math.sqrt(Math.max(0, R * R - x * x - y * y)) + lift]

// Sebagian kulit bola di sekeliling kepala. Sudut 0 = tepat di depan wajah; atas dan bawah dihitung dari ubun-ubun.
const naik = (a, b, x) => halus(Math.min(1, Math.max(0, (x - a) / (b - a))))
function tempurung(r, lebar, atas, bawah, color) {
  const geo = new THREE.PlaneGeometry(1, 1, 32, 9)
  const { position, normal } = geo.attributes
  const v = new THREE.Vector3()
  for (let i = 0; i < position.count; i++) {
    const a = position.getX(i) * 2 * lebar
    const t = atas(Math.abs(a)) + (bawah(Math.abs(a)) - atas(Math.abs(a))) * (0.5 - position.getY(i))
    v.set(Math.sin(a) * Math.sin(t), Math.cos(t), Math.cos(a) * Math.sin(t))
    normal.setXYZ(i, v.x, v.y, v.z)
    position.setXYZ(i, v.x * r, v.y * r, v.z * r)
  }
  return mesh(geo, color)
}
// Rambut yang jatuh di belakang dan samping kepala, terbuka selebar `buka` ke arah wajah. Titiknya dari bawah ke atas.
function urai(titik, buka, color) {
  const luar = mesh(new THREE.LatheGeometry(titik.map(([r, y]) => new THREE.Vector2(r, y)), 22, buka, Math.PI * 2 - buka * 2), color)
  const dalam = luar.geometry.clone() // sisi dalamnya terlihat dari depan, di belakang leher
  dalam.index.array.reverse()
  dalam.computeVertexNormals()
  return outlined(luar).add(mesh(dalam, color))
}

// Rambut: garisnya melengkung dari dahi, turun ke cambang di depan telinga, lalu ke tengkuk.
// Di bawah topi jari-jarinya lebih kecil daripada topinya dan tanpa poni, supaya tidak menembus kainnya.
function hair(color, { topi, poni = !topi, dahi = 0.92 } = {}) {
  const g = new THREE.Group()
  g.add(tempurung(topi ? 0.578 : 0.598, Math.PI, () => 0, (a) => dahi + (1.62 - dahi) * naik(0.7, 1.25, a) + 0.55 * naik(1.6, 2.15, a), color))
  if (!poni) return g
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
  const n = petals * (r < 0.1 ? 4 : 6)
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
  const HAIR = spec.rambut ?? RAMBUT
  const kain = (bawaan) => songket(spec.kain ?? bawaan)
  // Jambul besar yang disisir ke samping.
  const sisir = () => {
    for (const [x, y, z, sx, sy, miring] of [[-0.1, 0.44, 0.3, 1.75, 0.8, 0.28], [0.27, 0.38, 0.3, 0.95, 0.75, -0.75]]) {
      const m = ball(0.2, HAIR, x, y, z)
      m.scale.set(sx, sy, 0.95)
      m.rotation.z = miring
      g.add(m)
    }
  }
  if (type === 'rambut') g.add(hair(HAIR))
  else if (type === 'cepak') g.add(hair(HAIR, { poni: false, dahi: 0.84 }))
  else if (type === 'belah') {
    g.add(hair(HAIR, { poni: false }))
    sisir()
  } else if (type === 'gondrong') {
    g.add(hair(HAIR, { poni: false }), urai([[0.44, -0.6], [0.55, -0.5], [0.605, -0.25], [0.61, 0.05], [0.56, 0.24]], 1.3, HAIR))
    sisir()
  } else if (type === 'bob') {
    g.add(hair(HAIR), urai([[0.5, -0.45], [0.6, -0.38], [0.635, -0.16], [0.62, 0.08], [0.56, 0.25]], 1.02, HAIR))
  } else if (type === 'kuncir') {
    const ekor = outlined(ball(0.2, HAIR, 0, -0.1, -0.74))
    ekor.scale.set(0.9, 2.1, 0.8)
    ekor.rotation.x = 0.1
    const pita = hoop(0.12, 0.06, spec.kain, 0, 0.25, -0.6)
    pita.rotation.x = 0.5
    g.add(hair(HAIR), ball(0.16, HAIR, 0, 0.27, -0.68), ekor, pita)
  } else if (type === 'kepang') {
    g.add(hair(HAIR))
    for (const s of [-1, 1]) {
      const jalur = new THREE.CatmullRomCurve3([[0.5, -0.16, -0.16], [0.54, -0.4, 0.02], [0.47, -0.6, 0.24], [0.36, -0.86, 0.42]].map(([x, y, z]) => new THREE.Vector3(x * s, y, z)))
      for (let i = 0; i < 7; i++) {
        const p = jalur.getPoint(i / 6)
        g.add(ball(0.112 - i * 0.006, i === 5 ? spec.kain : HAIR, p.x, p.y, p.z))
      }
    }
  } else if (type === 'botak') {
    // Tanpa rambut.
  }
  else if (type === 'destar') {
    g.add(hair(HAIR, { topi: true }))
    const wrap = outlined(lathe([[0.585, 0.27], [0.59, 0.36], [0.5, 0.52], [0.3, 0.62], [0.001, 0.65]], kain('#b92b30')))
    g.add(wrap, hoop(0.585, 0.028, GOLD, 0, 0.29, 0))
    wrap.parent.children.at(-1).rotation.x = Math.PI / 2
    const tip = outlined(lathe([[0.001, 0], [0.19, 0.05], [0.14, 0.24], [0.05, 0.44], [0.001, 0.52]], kain('#b92b30')))
    tip.position.set(0.18, 0.5, 0)
    tip.rotation.z = -0.55
    g.add(tip)
  } else if (type === 'blangkon') {
    g.add(hair(HAIR, { topi: true }))
    g.add(outlined(lathe([[0.59, 0.26], [0.595, 0.4], [0.5, 0.56], [0.001, 0.64]], kain('#6b3f1f'))))
    const band = hoop(0.59, 0.03, 0x3f2413, 0, 0.28, 0)
    band.rotation.x = Math.PI / 2
    g.add(band, outlined(ball(0.16, kain('#6b3f1f'), 0, 0.12, -0.6)))
  } else if (type === 'sanggul') {
    g.add(hair(HAIR), outlined(ball(0.31, HAIR, 0, 0.02, -0.7)))
    const ring = hoop(0.22, 0.03, GOLD, 0, 0.02, -0.93)
    g.add(ring, ball(0.07, GOLD, 0, 0.02, -1))
    // Bunga melati di sisi kepala.
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2
      g.add(ball(0.055, CREAM, 0.52 + Math.cos(a) * 0.02, 0.22 + Math.sin(a) * 0.07, 0.2 + Math.cos(a) * 0.07))
    }
    g.add(ball(0.05, GOLD, 0.56, 0.22, 0.2))
  } else if (type === 'peci') {
    const peci = outlined(lathe([[0.592, 0.24], [0.6, 0.3], [0.565, 0.62], [0.53, 0.66], [0.001, 0.67]], spec.kain))
    peci.scale.x = 0.97
    g.add(hair(HAIR, { topi: true }), peci)
  } else if (type === 'ikal') {
    g.add(hair(HAIR))
    // Gulungan kecil yang menyebar rata di tempurung rambut.
    for (let i = 0; i < 34; i++) {
      const y = 1 - (i / 33) * 1.12
      const r = Math.sqrt(1 - y * y)
      const a = i * 2.4
      if (Math.cos(a) * r > -0.35 && y < 0.5 - Math.min(0, Math.cos(a) * r) * 0.6) continue // wajah dan telinganya tetap terbuka
      g.add(ball(0.15, HAIR, Math.sin(a) * r * 0.56, y * 0.56, Math.cos(a) * r * 0.56))
    }
  } else if (type === 'panjang') {
    g.add(hair(HAIR), urai([[0.4, -0.76], [0.5, -0.68], [0.57, -0.42], [0.615, -0.12], [0.61, 0.08], [0.56, 0.25]], 1.2, HAIR))
    // Bando hanya di atas kepala, dari telinga ke telinga.
    const bando = mesh(new THREE.TorusGeometry(0.61, 0.036, 6, 24, Math.PI * 0.86), spec.kain)
    bando.rotation.set(-0.12, 0, Math.PI * 0.07, 'YXZ')
    g.add(bando)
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
    const cloth = kain({ suntiang: '#b01e30', paes: '#f1dfba', kerudung: '#6fa79a' }[type] ?? '#a82a48')
    if (spec.hijab) g.add(...hijabNia(cloth))
    else {
      g.add(mesh(new THREE.SphereGeometry(0.61, 24, 12, 0, Math.PI * 2, 0, 0.98), cloth))
      g.add(mesh(new THREE.SphereGeometry(0.607, 24, 12, Math.PI * 0.91, Math.PI * 1.18, 0.85, 1.55), cloth))
    }
    if (type === 'kerudung' || type === 'pasmina') {
      // Jatuh menutupi bahu dan dada, lebih lebar daripada lengannya supaya bajunya tidak menembus kain.
      const bahu = outlined(lathe(type === 'kerudung' ? [[0.545, -0.84], [0.525, -0.7], [0.45, -0.52], [0.36, -0.36]] : [[0.5, -0.7], [0.45, -0.56], [0.36, -0.38]], cloth))
      bahu.scale.z = 0.9
      g.add(bahu)
      if (type === 'pasmina') {
        const lilit = outlined(hoop(0.36, 0.1, cloth, 0, -0.46, 0.05))
        lilit.rotation.x = Math.PI / 2 + 0.22
        const juntai = outlined(capsule(0.11, 0.34, cloth, 0.2, -0.76, 0.42))
        juntai.scale.z = 0.4
        juntai.rotation.set(-0.12, 0.3, 0.1)
        g.add(lilit, juntai)
      }
      return g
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
  const HAIR = spec.rambut ?? RAMBUT
  const eyes = []
  for (const s of [-1, 1]) {
    const eye = new THREE.Group()
    eye.position.set(...onFace(0.2 * s, -0.03, -0.015))
    eye.rotation.y = 0.36 * s
    const iris = ball(0.085, EYE, 0, 0, 0)
    iris.scale.set(0.95, 1.28, 0.42)
    if (spec.mata === 'senyum') eye.add(curve([[-0.085, -0.02, 0.02], [0, 0.055, 0.035], [0.085, -0.02, 0.02]], 0.019, EYE))
    else eye.add(iris, ball(0.028, GLINT, 0.028, 0.042, 0.036), ball(0.013, GLINT, -0.026, -0.04, 0.038))
    if (spec.mata === 'besar') eye.children.forEach((o) => (o.scale.multiplyScalar(1.17), o.position.multiplyScalar(1.17)))
    if (spec.mata === 'sipit') eye.children.forEach((o) => ((o.scale.y *= 0.6), (o.position.y *= 0.6)))
    const bulu = { besar: 0.018, sipit: -0.035, senyum: -0.06 }[spec.mata] ?? 0
    if (spec.girl) eye.add(curve([[0.05 * s, 0.085 + bulu, 0.02], [0.12 * s, 0.12 + bulu, 0.005]], 0.012, EYE))
    g.add(eye)
    eyes.push(eye)
    const [dalam, tengah, luar, tebal] = { tegas: [0.125, 0.165, 0.175, 0.02], datar: [0.155, 0.158, 0.152, 0.018], tipis: [0.14, 0.175, 0.14, 0.009], tebal: [0.142, 0.172, 0.14, 0.027] }[spec.alisnya] ?? [0.14, 0.17, 0.135, spec.alis ?? 0.016]
    g.add(curve([onFace(0.11 * s, dalam, 0.012), onFace(0.2 * s, tengah, 0.012), onFace(0.29 * s, luar, 0.012)], tebal, mat(HAIR)))
    const cheek = mesh(blush(spec.kulit ?? SKIN), SKIN, ...onFace(0.33 * s, -0.19, 0.014))
    cheek.lookAt(cheek.position.clone().multiplyScalar(2))
    g.add(cheek)
  }
  const nose = ball(0.04, spec.hidung ?? 0xeeac85, ...onFace(0, -0.11, 0.004))
  nose.scale.z = 0.7
  g.add(nose)
  // Mulut tamu yang berkumis sedikit lebih rendah, supaya tidak tertimpa kumisnya.
  const turun = spec.kumisnya === 'tipis' || spec.kumisnya === 'tebal' ? 0.035 : 0
  const titik = (x, y, angkat) => onFace(x, y - turun, angkat)
  const bibir = spec.bibir ? mat(spec.bibir) : LIP
  // Dua mulut bergantian: yang biasa, dan yang terbuka saat berbicara atau tertawa. Titik nolnya di bibir atas, jadi membukanya ke bawah.
  const [mulut, buka] = [new THREE.Group(), new THREE.Group()]
  for (const o of [mulut, buka]) o.position.set(...titik(0, -0.21, 0))
  g.add(mulut, buka)
  const pasang = (ke, m) => {
    m.position.sub(ke.position)
    ke.add(m)
  }
  const datar = (ke, gambar, color, y, angkat) => {
    const s = new THREE.Shape()
    gambar(s)
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 8), color)
    m.position.set(...titik(0, y, angkat))
    m.rotation.x = 0.42
    pasang(ke, m)
  }
  const terbuka = (ke) => {
    datar(ke, (s) => {
      s.moveTo(-0.115, 0.03)
      s.quadraticCurveTo(0, 0.012, 0.115, 0.03)
      s.bezierCurveTo(0.1, -0.12, -0.1, -0.12, -0.115, 0.03)
    }, mat('#5a1216'), -0.24, 0.02)
    datar(ke, (s) => s.absellipse(0, -0.052, 0.05, 0.024, 0, Math.PI * 2), mat('#e0707a'), -0.24, 0.026)
    datar(ke, (s) => {
      s.moveTo(-0.098, 0.022)
      s.quadraticCurveTo(0, 0.008, 0.098, 0.022)
      s.quadraticCurveTo(0, -0.022, -0.098, 0.022)
    }, GLINT, -0.24, 0.026)
    pasang(ke, curve([titik(-0.12, -0.208, 0.014), titik(0, -0.226, 0.018), titik(0.12, -0.208, 0.014)], 0.011, bibir))
  }
  terbuka(buka)
  if (spec.mulut ? spec.mulut === 'lebar' : spec.bibir) {
    // Senyum lebar yang memperlihatkan gigi.
    datar(mulut, (s) => {
      s.moveTo(-0.135, 0.03)
      s.quadraticCurveTo(0, -0.012, 0.135, 0.03)
      s.quadraticCurveTo(0, -0.15, -0.135, 0.03)
    }, GLINT, -0.24, 0.022)
    pasang(mulut, curve([titik(-0.14, -0.21, 0.014), titik(0, -0.253, 0.02), titik(0.14, -0.21, 0.014)], 0.01, bibir))
    pasang(mulut, curve([titik(-0.14, -0.21, 0.014), titik(-0.08, -0.29, 0.02), titik(0, -0.318, 0.022), titik(0.08, -0.29, 0.02), titik(0.14, -0.21, 0.014)], 0.013, bibir))
  } else if (spec.mulut === 'tertawa') terbuka(mulut)
  else {
    const garis = { kalem: [[-0.06, -0.24], [0, -0.25], [0.06, -0.24]], cool: [[-0.08, -0.25], [0.01, -0.262], [0.11, -0.2]] }[spec.mulut] ?? [[-0.1, -0.21], [0, -0.265], [0.1, -0.21]]
    pasang(mulut, curve(garis.map(([x, y], i) => titik(x, y, i === 1 ? 0.014 : 0.012)), 0.019, bibir))
  }
  if (spec.kumis) g.add(...kumis(curve, onFace))
  if (spec.kumisnya === 'tipis') for (const s of [-1, 1]) g.add(curve([onFace(0.018 * s, -0.168, 0.01), onFace(0.07 * s, -0.172, 0.011), onFace(0.125 * s, -0.198, 0.008)], 0.012, mat(HAIR)))
  if (spec.kumisnya === 'tebal') {
    for (const s of [-1, 1]) {
      const m = ball(0.075, HAIR, ...onFace(0.06 * s, -0.182, 0))
      m.scale.set(1.1, 0.42, 0.5)
      m.rotation.set(0, 0.12 * s, -0.24 * s)
      g.add(m)
    }
  }
  if (spec.kumisnya === 'jenggot') g.add(tempurung(0.578, 0.5, (a) => 2.24 + a * a * 0.9, () => 2.62, HAIR))
  if (spec.kumisnya === 'brewok') g.add(tempurung(0.576, 1.62, (a) => 2.24 - 0.72 * naik(0.45, 1.3, a), (a) => 2.75 - 0.45 * naik(0.9, 1.62, a), HAIR))
  if (spec.kacamata && spec.kacamata !== 'tanpa') {
    for (const s of [-1, 1]) {
      const kotak = spec.kacamata === 'kotak'
      const bingkai = mesh(kotak ? new THREE.TorusGeometry(0.165, 0.016, 5, 4).rotateZ(Math.PI / 4).scale(1.08, 0.9, 1) : new THREE.TorusGeometry(0.135, 0.016, 6, 24), 0x2a150e, ...onFace(0.2 * s, -0.03, 0.05))
      bingkai.rotation.y = 0.36 * s
      if (spec.kacamata === 'hitam') bingkai.add(mesh(new THREE.SphereGeometry(0.135, 16, 6, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2).scale(1, 1, 0.22), 0x2a1a1c))
      g.add(bingkai, curve([onFace(0.33 * s, 0, 0.05), [0.5 * s, 0.02, 0.32], [0.57 * s, 0.02, 0.05]], 0.014, EYE))
    }
    g.add(curve([onFace(-0.07, -0.01, 0.045), onFace(0, 0.012, 0.055), onFace(0.07, -0.01, 0.045)], 0.014, EYE))
  }
  return { g, eyes, mulut, buka }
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

// Menoleh ke titik `ke` (atau kembali ke sikap semula bila kosong) selama jaraknya di bawah `jangkau`. Dipanggil setelah walk(), sway(), dan gaya lain.
// Yang ada di belakang punggung tidak terlihat; selebihnya leher berputar paling jauh `batas`.
export function menoleh(person, ke, dt, jangkau = 5, batas = 1.1) {
  const u = person.userData
  const dx = ke ? ke.x - person.position.x : 0
  const dz = ke ? ke.z - person.position.z : 0
  const d = Math.hypot(dx, dz)
  const beda = Math.atan2(dx, dz) - person.rotation.y
  const sudut = Math.atan2(Math.sin(beda), Math.cos(beda))
  // Batasnya dilonggarkan selama sedang menatap, supaya kepalanya tidak bolak-balik di tepi jangkauan.
  const tampak = !!ke && d > 0.2 && d < jangkau + (u.menatap ? 0.8 : 0) && Math.abs(sudut) < (u.menatap ? 2.6 : 2.2)
  u.menatap = tampak
  u.tatap = (u.tatap ?? 0) + ((tampak ? 1 : 0) - (u.tatap ?? 0)) * Math.min(1, dt * 5)
  if (tampak) {
    u.toleh = (u.toleh ?? 0) + (Math.max(-batas, Math.min(batas, sudut)) - (u.toleh ?? 0)) * Math.min(1, dt * 7)
    u.tunduk = Math.max(-0.3, Math.min(0.3, Math.atan2(person.position.y - (ke.y ?? 0), Math.max(1, d))))
  }
  if (u.tatap < 0.01) return
  const { rotation } = u.head
  rotation.y += (u.toleh - rotation.y) * u.tatap
  rotation.x += (u.tunduk - rotation.x) * u.tatap
}

// Mulut terbuka selebar k: 0 kembali ke mulutnya yang biasa, 1 terbuka penuh.
export function berucap(person, k) {
  const { mulut, buka } = person.userData
  if (k === person.userData.ucap) return
  person.userData.ucap = k
  const terbuka = k > 0.05
  mulut.scale.setScalar(terbuka ? 0.0001 : 1)
  buka.scale.setScalar(0.0001)
  if (terbuka) buka.scale.set(0.72 + 0.28 * k, 0.15 + 0.95 * k, 1)
  mulut.updateMatrix()
  buka.updateMatrix()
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

// Tangan kanan (i = 0) atau kiri meraih sebuah titik di depan badan (satuan badan). Lengannya memanjang sedikit supaya sampai.
export function raih(person, x, y, z, k, i = 0) {
  const arm = person.userData.arms[i]
  const dx = x - arm.position.x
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
  const size = person.scale.y * person.userData.tinggi
  const dada = antara(1.9, 2.25)
  const goyang = Math.sin(Math.max(0, t - 0.45) * 13) * 0.07 * (1 - dada)
  const campur = (a, b) => a + (b - a) * dada
  const k = antara(0, 0.4) * (1 - antara(2.9, LAMA_SALAMAN))
  raih(person, campur(0, -0.04), campur((0.95 + goyang) / size, 1), campur(gap / 2 / size, 0.4), k)
  const { rig, head } = person.userData
  rig.rotation.x += 0.13 * dada * k
  head.rotation.x += 0.18 * dada * k
}

// Hati merah dan jari tangan untuk pose foto.
function hati(size) {
  const s = new THREE.Shape()
  s.moveTo(0, -0.2)
  s.bezierCurveTo(-0.34, 0.04, -0.2, 0.26, 0, 0.1)
  s.bezierCurveTo(0.2, 0.26, 0.34, 0.04, 0, -0.2)
  const m = outlined(mesh(plate(s, 0.05), 0xd9303f))
  m.scale.setScalar(size)
  return m
}
// Sikap diam untuk foto, dari pose.js. sisi -1 = dicerminkan. Mengembalikan fungsi untuk melepasnya lagi.
export function berpose(person, pose, sisi = 1) {
  const u = person.userData
  const { rig, head, arms, legs } = u
  const { tangan = [], kaki = [0, 0], buka = 0, naik = 0, miring = 0, kepala = [0, 0, 0] } = pose
  const semula = u.greet
  Object.assign(u, { greet: pose.salam ? 1 : 0, lean: 0, squash: 0, lift: 0 })
  u.walk(0, 0, 1)
  for (const i of [0, 1]) {
    const n = sisi > 0 ? i : 1 - i
    if (tangan[n]) raih(person, tangan[n][0] * sisi, tangan[n][1], tangan[n][2], 1, i)
    legs[i].rotation.set(kaki[n], 0, (i ? 1 : -1) * buka)
  }
  rig.position.y += naik
  rig.rotation.z = miring * sisi
  head.rotation.set(kepala[0], kepala[1] * sisi, kepala[2] * sisi)
  const alat = new THREE.Group()
  if (pose.hati && (!pose.satu || sisi > 0)) {
    const [x, y, z, size] = pose.hati
    const h = hati(size)
    h.position.set(x * sisi, y, z)
    alat.add(h)
  }
  if (pose.jari) {
    const [x, y, z] = tangan[0]
    for (const s of pose.jari === 'dua' ? [-1, 1] : [0]) {
      const jari = outlined(capsule(s ? 0.034 : 0.045, s ? 0.15 : 0.08, u.kulit, x * sisi + s * 0.05, y + (s ? 0.17 : 0.13), z), 0.012)
      jari.rotation.z = -s * 0.24
      alat.add(jari)
    }
  }
  rig.add(alat)
  return () => {
    alat.removeFromParent()
    alat.traverse((o) => o.isMesh && o.geometry.dispose())
    u.greet = semula
  }
}

// Bentuk muka: menggeser titik-titik kepala, jadi rambut, kerudung, dan kacamatanya ikut menyesuaikan.
const RAUT = {
  lonjong: (p) => p.set(p.x * 0.9, p.y * 1.07, p.z * 0.96),
  kotak(p, d) {
    p.x *= 1 + 0.1 * d
    p.y *= 1 - 0.05 * d
  },
  tembam(p, d) {
    p.x *= 1 + 0.17 * d
    p.z *= 1 + 0.05 * d
    p.y *= 1 - 0.07 * d
  },
  lancip(p, d) {
    p.x *= 1 - 0.24 * d
    p.y *= 1 + 0.07 * d
  },
}
function rautkan(badan, eyes, mulut, muka) {
  const ubah = RAUT[muka]
  if (!ubah) return
  const p = new THREE.Vector3()
  // d: 0 dari mata ke atas, 1 di rahang, lalu kembali 0 di bahu.
  const geser = () => ubah(p, halus(Math.min(1, Math.max(0, 0.05 - p.y) / 0.36)) * halus(Math.min(1, Math.max(0, p.y + 0.95) / 0.35)))
  for (const { geometry } of badan.children) {
    const { position, skinIndex } = geometry.attributes
    for (let i = 0; i < position.count; i++) {
      const tulang = skinIndex.getX(i) // menurut urutannya: 1 = kepala, 6 dan 7 = mulut
      const { x = 0, y = 0, z = 0 } = mulut[tulang - 6]?.position ?? {}
      if (tulang !== 1 && !mulut[tulang - 6]) continue
      p.fromBufferAttribute(position, i).add({ x, y, z })
      geser()
      p.sub({ x, y, z })
      position.setXYZ(i, p.x, p.y, p.z)
    }
  }
  for (const { position } of eyes) {
    p.copy(position)
    geser()
    position.copy(p)
  }
}

// Titik di permukaan dada.
const dada = (x, y, lift = 0.02) => {
  const r = y > 1.12 ? 0.31 - (y - 1.12) * 0.67 : 0.31 + (1.12 - y) * 0.2
  return [x, y, Math.sqrt(Math.max(0, r * r - x * x)) + lift]
}
// Selembar kain yang menempel di dada.
function lembar(rig, lebar, bawah, lift, color) {
  const geo = new THREE.PlaneGeometry(1, 1, 8, 8)
  const at = geo.attributes.position
  for (let i = 0; i < at.count; i++) {
    const v = at.getY(i) + 0.5
    at.setXYZ(i, ...dada(at.getX(i) * lebar(v), bawah + v * (1.235 - bawah), lift))
  }
  geo.computeVertexNormals()
  rig.add(mesh(geo, color))
}
// Kemeja, dasi, dan kerah jas di dada.
function kerahJas(rig, kerah) {
  lembar(rig, (v) => 0.34 * v, 0.84, 0.012, 0xfffaf0)
  lembar(rig, (v) => 0.075 - 0.03 * v, 0.88, 0.03, 0x9c1f2b)
  for (const s of [-1, 1]) rig.add(curve([dada(0.17 * s, 1.23, 0.01), dada(0.1 * s, 1.04, 0.012), dada(0, 0.83, 0.014)], 0.032, mat(kerah)))
  rig.add(ball(0.03, kerah, ...dada(0, 0.75, 0.02)))
}
// Bagian depan baju: kerah dan kancingnya. Kancing ditiadakan bila ada kalung di tempat yang sama.
function depanBaju(rig, { depan, kerah, hias = [] }) {
  const leher = (r, tebal, color) => {
    const collar = hoop(r, tebal, color, 0, 1.22, 0.01)
    collar.rotation.x = Math.PI / 2 + 0.15
    rig.add(collar)
  }
  if (depan === 'koko' || depan === 'kemeja') {
    leher(0.2, 0.045, kerah)
    lembar(rig, () => 0.1, depan === 'kemeja' ? 0.66 : 0.86, 0.012, kerah)
    for (const y of [1.1, 0.99, 0.88]) rig.add(ball(0.022, 0xfffaf0, ...dada(0, y, 0.016)))
    if (depan === 'kemeja') for (const s of [-1, 1]) {
      const daun = outlined(ball(0.085, kerah, ...dada(0.085 * s, 1.185, 0.02)), 0.01)
      daun.scale.set(0.95, 0.62, 0.3)
      daun.rotation.set(-0.5, 0.3 * s, 0.6 * s)
      rig.add(daun)
    }
    return
  }
  if (depan === 'kebaya') {
    for (const s of [-1, 1]) rig.add(curve([dada(0.17 * s, 1.235, 0.004), dada(0.12 * s, 1.08, 0.008), dada(0, 0.87, 0.01)], 0.02, mat(GOLD)))
    if (!hias.includes('kalung')) rig.add(ball(0.04, GOLD, ...dada(0, 0.89, 0.02)))
    return
  }
  leher(0.2, 0.035, GOLD)
  if (hias.includes('kalung')) return
  if (depan === 'beskap') for (const [x, y] of [[-0.13, 1.12], [-0.09, 1.02], [-0.05, 0.92]]) rig.add(ball(0.03, GOLD, ...dada(x, y, 0.01)))
  else for (const [y, z] of [[1.08, 0.325], [0.95, 0.338]]) rig.add(ball(0.035, GOLD, 0, y, z))
}
// Hiasan pilihan tamu di badan.
function hiasi(rig, hias, baju) {
  if (hias.includes('kalung')) adorn(rig, ['kalung'])
  if (hias.includes('selempang')) {
    // Melingkar dari bahu kiri ke pinggul kanan.
    const geo = new THREE.PlaneGeometry(1, 1, 40, 2)
    const at = geo.attributes.position
    for (let i = 0; i < at.count; i++) {
      const a = at.getX(i) * Math.PI * 2
      const y = 0.99 - Math.sin(a) * 0.21 + at.getY(i) * 0.13
      const r = (y > 1.12 ? 0.31 - (y - 1.12) * 0.67 : 0.31 + (1.12 - y) * 0.2) + 0.034
      at.setXYZ(i, Math.sin(a) * r, y, Math.cos(a) * r)
    }
    geo.computeVertexNormals()
    rig.add(mesh(geo, songket(['#d98a2b', '#d2622a', '#f7e4c0'].includes(baju) ? '#7a1c22' : '#d98a2b')))
  }
  if (hias.includes('bunga')) {
    const [x, y, z] = dada(-0.2, 0.93, 0.035)
    for (let i = 0; i < 5; i++) rig.add(ball(0.034, 0xfffaf0, x + Math.sin(i * 1.257) * 0.042, y + Math.cos(i * 1.257) * 0.042, z))
    rig.add(ball(0.03, 0xe8566f, x, y, z + 0.02))
  }
}

// Melepas tokoh yang tidak dipakai lagi beserta bentuknya di kartu grafis.
export function buang(person) {
  person.removeFromParent()
  bulat.splice(bulat.indexOf(person.userData.blob), 1)
  person.traverse((o) => {
    if (!o.isSkinnedMesh) return
    o.geometry.dispose()
    o.skeleton.dispose()
  })
}

const SANTAI = { kaki: 0.75, tangan: 0.675, buka: 0.42, pantul: 0.09, goyang: 0.04, condong: 0.07, irama: 1, pinggul: 0, kepala: 0 }

// Tinggi sekitar 2.3 satuan, menghadap +z. walk() menggerakkan kaki, tangan, dan kedipan.
export function makePerson(spec) {
  const root = new THREE.Group()
  const rig = new THREE.Group()
  root.add(rig)

  const { lebar = 1, tinggi = 1, jalan = SANTAI } = spec
  const legs = [-1, 1].map((s) => {
    const pivot = new THREE.Group()
    pivot.position.set(0.16 * s, 0.56, 0)
    pivot.add(outlined(capsule(0.11, 0.22, spec.legs ?? spec.kulit ?? SKIN, 0, -0.24, 0)))
    const shoe = outlined(ball(0.15, spec.sepatu ?? RAMBUT, 0, -0.45, 0.06))
    shoe.scale.set(0.95, 0.68, 1.4)
    pivot.add(shoe)
    rig.add(pivot)
    return pivot
  })

  const kulit = spec.kulit ?? SKIN
  const cloth = bahan(spec.body, spec.corak ?? (spec.print ? 'kawung' : 'songket'))
  const corakBawah = spec.corakBawah ?? (spec.batik ? 'kawung' : 'songket')
  const lower = spec.skirt && bahan(spec.skirt, corakBawah)
  // Sampiang: songket pendek yang dililitkan di atas celana.
  if (spec.wrap) rig.add(outlined(lathe([[0.4, 0.46], [0.405, 0.6], [0.39, 0.76]], bahan(spec.wrap, corakBawah))))
  if (spec.skirt) rig.add(outlined(lathe(spec.mekar ? [[0.001, 0.17], [0.6, 0.18], [0.53, 0.34], [0.39, 0.62], [0.3, 0.86]] : [[0.001, 0.17], [0.5, 0.18], [0.47, 0.34], [0.37, 0.6], [0.3, 0.86]], lower)))
  // Baju: bahu membulat, sedikit melebar di bawah.
  if (spec.tunik) rig.add(outlined(lathe([[0.3, 0.36], [0.47, 0.37], [0.42, 0.54], [0.38, 0.72]], cloth)))
  rig.add(outlined(lathe([[0.001, 0.64], [0.4, 0.65], [0.385, 0.76], [0.33, 0.96], [0.31, 1.12], [0.23, 1.24], [0.001, 1.28]], cloth)))
  if (spec.sash) {
    rig.add(outlined(lathe([[0.37, 0.7], [0.388, 0.76], [0.368, 0.84]], spec.sash)))
    // Simpul selendang di belakang, supaya punggung tidak polos.
    for (const s of [-1, 1]) {
      const tail = capsule(0.055, 0.22, spec.sash, 0.08 * s, 0.6, -0.4)
      tail.rotation.set(0.25, 0, 0.28 * s)
      rig.add(tail)
    }
    rig.add(ball(0.09, spec.sash, 0, 0.77, -0.39))
  }
  if (spec.jas) kerahJas(rig, spec.jas)
  else depanBaju(rig, spec)
  hiasi(rig, spec.hias ?? [], spec.body)
  adorn(rig, spec.extras ?? [])
  // Badan ramping atau berisi: semua yang di badan melebar bersama, kepala dan tangan tidak.
  const batang = new THREE.Group()
  batang.add(...rig.children.filter((o) => !legs.includes(o)))
  batang.scale.set(lebar, 1, lebar)
  rig.add(batang)

  const arms = [-1, 1].map((s) => {
    const pivot = new THREE.Group()
    pivot.position.set((0.31 + (lebar - 1) * 0.28) * s, 1.12, 0)
    pivot.add(outlined(lathe(spec.pendek ? [[0.001, -0.22], [0.125, -0.2], [0.115, -0.12], [0.085, 0], [0.001, 0.06]] : [[0.001, -0.4], [0.125, -0.38], [0.11, -0.2], [0.085, 0], [0.001, 0.06]], cloth)))
    if (spec.pendek) pivot.add(outlined(capsule(0.072, 0.18, kulit, 0, -0.3, 0)))
    const cuff = hoop(spec.pendek ? 0.118 : 0.105, spec.pendek ? 0.018 : 0.028, spec.jas ? 0xfffaf0 : (spec.kerah ?? GOLD), 0, spec.pendek ? -0.2 : -0.37, 0)
    cuff.rotation.x = Math.PI / 2
    if (spec.hias?.includes('gelang') && s > 0) {
      const gelang = hoop(spec.pendek ? 0.082 : 0.122, 0.024, spec.kerah || spec.jas ? GOLD : CREAM, 0, spec.pendek ? -0.37 : -0.33, 0)
      gelang.rotation.x = Math.PI / 2
      pivot.add(gelang)
    }
    const hand = outlined(ball(0.105, kulit, 0, -0.47, 0))
    hand.scale.set(0.9, 1.1, 0.9)
    pivot.add(cuff, hand)
    rig.add(pivot)
    return pivot
  })

  const head = new THREE.Group()
  head.position.y = 1.76
  const skull = outlined(ball(R, kulit, 0, 0, 0))
  const { g: features, eyes, mulut, buka } = face(spec)
  head.add(skull, features, hat(spec.hat, spec))
  if (spec.telinga ?? !spec.girl) for (const s of [-1, 1]) {
    head.add(outlined(ball(0.11, kulit, 0.55 * s, -0.05, 0)))
    if (spec.hias?.includes('anting')) head.add(ball(0.03, GOLD, 0.61 * s, -0.165, 0.03), ball(0.045, GOLD, 0.615 * s, -0.225, 0.03))
  }
  rig.add(head)

  // Seluruh badan digabung per bahan. Wajah pendukung tidak perlu berkedip.
  root.traverse((o) => (o.castShadow = false)) // bayangan sungguhan hanya untuk benda diam
  const tulang = [rig, head, ...legs, ...arms, mulut, buka, ...(spec.lite ? [] : eyes)]
  const badan = merge(rig, tulang, [1.5, 2.6])
  rautkan(badan, eyes, [mulut, buka], spec.muka)
  const lama = []
  rig.traverse((o) => o.isMesh && lama.push(o))
  lama.forEach((o) => o.removeFromParent())
  root.add(badan)
  // Bayangan bulat di tanah.
  const blob = new THREE.Object3D()
  blob.position.y = 0.05
  root.add(blob)
  bulat.push(blob)
  Object.assign(root.userData, { rig, head, legs, arms, mulut, buka, blob, kulit, tinggi, pendiam: spec.mulut === 'cool' || spec.mulut === 'kalem', lean: 0, lift: 0, squash: 0 })
  mulut.matrixAutoUpdate = buka.matrixAutoUpdate = false // hanya dihitung saat mulutnya berubah
  berucap(root, 0)
  root.userData.greet = spec.salam ? 1 : 0 // 1 = salam, kedua tangan bertemu di depan dada

  // phase bertambah saat berjalan; amount 0 = diam.
  root.userData.walk = (phase, amount, time = 0) => {
    phase *= jalan.irama
    const ayun = Math.sin(phase) * amount
    const s = ayun * jalan.kaki
    // Sikap tari terakhir dihapus dulu.
    legs[0].rotation.set(s, 0, 0)
    legs[1].rotation.set(-s, 0, 0)
    rig.position.x = blob.position.x = head.position.x = 0
    rig.rotation.y = ayun * jalan.pinggul
    arms[0].scale.y = arms[1].scale.y = 1
    const hello = root.userData.greet
    const rest = (-1.2 - Math.sin(time * 1.4) * 0.05) * hello
    const swing = ayun * jalan.tangan * (1 - hello)
    const buka = 0.42 + (jalan.buka - 0.42) * amount
    arms[0].rotation.set(rest - swing, 0, -buka + (buka + 0.56) * hello)
    arms[1].rotation.set(rest + swing, 0, buka - (buka + 0.56) * hello)
    const { lean, lift, squash } = root.userData
    rig.position.y = Math.abs(Math.cos(phase)) * jalan.pantul * amount + Math.sin(time * 2.2) * 0.012 + lift
    rig.rotation.z = ayun * jalan.goyang + lean
    rig.scale.set(1 - squash * 0.5, 1 + squash, 1 - squash * 0.5).multiplyScalar(tinggi) // memipih saat mendarat, memanjang saat melompat
    rig.rotation.x = jalan.condong * amount // sedikit condong saat melangkah
    head.rotation.set(0, -ayun * jalan.pinggul * 0.8, Math.sin(time * 1.1) * 0.035 * (1 - amount) + ayun * jalan.kepala)
    const blink = time % 3.6 > 3.46 ? 0.12 : 1
    eyes[0].scale.y = eyes[1].scale.y = blink
  }
  return root
}
