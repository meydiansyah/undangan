// Pelataran pesta di depan rumah gadang, di tepi pantai Pasia Tiku. Semua benda dibangun dari kode.
import * as THREE from 'three'
import { gonjongRow, KAYON } from '../lib/ornaments.js'
import { couple, gallery, story } from '../lib/config.js'
import { makePerson, buang, menoleh, berucap, COUPLES, songket, sway, berjabat, berpose, bayanganTokoh, LAMA_SALAMAN } from './people.js'
import { spesifikasi } from './rupa.js'
import { POSE } from './pose.js'
import { createPasangan, SISI } from './pasangan.js'
import { mat, mesh, ball, box, cyl, cone, outlined, canvasTexture, textTexture, rewrite, merge, nanti } from './toon.js'
import { rumahGadang, rangkiang, atap } from './gadang.js'
import { naskah, jam, HURUF } from './naskah.js'
import { papan } from './papan.js'
import { rangkaKisah, JARAK } from './kisah.js'
import { PLACES, FRAMES, SHOTS, SPOTS, RACKS, GATES, PLANG, TREES, KAMERA } from './tata.js'
import { langkah, mundur } from './move.js'
import { meja, tempatSampah, jamuan, TEMPAT_SAMPAH } from './prasmanan.js'
import { createLife } from './life.js'
import { konfeti } from './konfeti.js'
import { gerak, PANJANG } from './tari.js'
import { scenery, HORIZON } from './scenery.js'
import { selatan } from './horizon.js'

const GOLD = 0xf2bb45
const RED = 0xb3262b
const WOOD = 0x8a4a2b
const IVORY = 0xfff3d9
const SPEED = 8
// Menyalami mempelai: naik di sisi kanan ke mempelai pria, lewat depan, ke mempelai wanita di sisi kiri, lalu berdiri untuk difoto.
// Angka salaman: 1 mempelai pria, 0 mempelai wanita, sesuai urutannya di pelaminan.
const ANTREAN = [
  { ke: [2.7, -12.1] }, { ke: [2.8, -13.85] }, { salaman: 1 },
  { ke: [2.5, -12.1] }, { ke: [-2.5, -12.1] }, { ke: [-2.8, -13.85] }, { salaman: 0 },
  { ke: [-2.5, -12.5] }, { pose: true },
]
// Berdua: pemain menepi seusai bersalaman, dan partner menyusul dari belakang. `tunggu` = sampai langkah pemain yang ke berapa.
const ANTREAN_BERDUA = [...ANTREAN.slice(0, 7), { ke: [-3.9, -12.1] }, { pose: true }]
const ANTREAN_PARTNER = [
  { ke: [3.9, -11.9] }, { tunggu: 4 }, { ke: [2.8, -13.85] }, { salaman: 1 },
  { ke: [2.5, -12.1] }, { tunggu: 8 }, { ke: [-2.3, -12.1] }, { ke: [-2.8, -13.85] }, { salaman: 0 },
]
const RIAS = 10.8 // letak ruang rias (z), di tengah pelataran
const WAJAH = ['kepala', 'muka', 'raut'] // bagian yang disorot dari dekat
const NEAR = 3.6

// Bentuk dari path SVG: tengah-bawah di titik nol, lebar sesuai permintaan, diberi tebal.
function extrude(d, width, depth, color) {
  const shape = new THREE.Shape()
  for (const [, c, rest] of d.matchAll(/([MLCZ])([^MLCZ]*)/g)) {
    const n = rest.trim().split(/[\s,]+/).map(Number)
    if (c === 'M') shape.moveTo(...n)
    else if (c === 'L') shape.lineTo(...n)
    else if (c === 'C') shape.bezierCurveTo(...n)
  }
  const shapes = [shape]
  const flat = new THREE.ShapeGeometry(shapes)
  flat.computeBoundingBox()
  const { min, max } = flat.boundingBox
  flat.dispose()
  const k = width / (max.x - min.x)
  const geo = new THREE.ExtrudeGeometry(shapes, { depth: depth / k, bevelEnabled: false, curveSegments: 8 })
  geo.translate(-(min.x + max.x) / 2, -max.y, -depth / k / 2)
  geo.scale(k, -k, k)
  geo.computeVertexNormals()
  const material = mat(color).clone()
  material.side = THREE.DoubleSide
  return mesh(geo, material)
}

function sign(text, width = 3.6) {
  const tex = textTexture(512, 128, (g, w, h) => {
    g.fillStyle = '#fff3d9'
    g.beginPath()
    g.roundRect(6, 6, w - 12, h - 12, 30)
    g.fill()
    g.strokeStyle = '#8a4a2b'
    g.lineWidth = 9
    g.stroke()
    g.fillStyle = '#5a1216'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = '700 62px "Cormorant Variable", Georgia, serif'
    g.fillText(text, w / 2, h / 2 + 5, w - 50)
  })
  return mesh(new THREE.PlaneGeometry(width, width / 4), new THREE.MeshBasicMaterial({ map: tex, transparent: true }))
}

const kecil = (src) => src.replace('/img/', '/img/kecil/').replace(/\.\w+$/, '.webp')

// Foto dipotong memenuhi bingkai (seperti object-fit: cover). Gambarnya diisi lewat userData.load(url) atau show(kanvas).
function photo(w, h) {
  const material = new THREE.MeshBasicMaterial({ color: 0xc9a27e })
  material.userData.live = true // gambarnya menyusul, jadi jangan dilebur saat penggabungan
  const g = new THREE.Group()
  g.add(outlined(box(w + 0.3, h + 0.3, 0.14, GOLD, 0, 0, -0.09), 0.06), mesh(new THREE.PlaneGeometry(w, h), material, 0, 0, 0.001))
  const put = (map) => {
    material.map?.dispose()
    material.map = map
    material.color.set(0xffffff)
    material.needsUpdate = true
  }
  // Beberapa lembar diputar bergantian sebentar, lalu berhenti di lembar pertama.
  g.userData.show = (...papers) => {
    g.userData.putar?.(9)
    const peta = papers.map((paper) => canvasTexture(paper.width, paper.height, (c) => c.drawImage(paper, 0, 0)))
    put(peta[0])
    let t = 0
    g.userData.putar = (dt) => {
      const jalan = (t += dt) < 2.4
      material.map = peta[jalan ? Math.floor(t / 0.14) % peta.length : 0]
      if (jalan) return
      peta.slice(1).forEach((m) => m.dispose())
      g.userData.putar = null
    }
  }
  g.userData.load = (url, scale) =>
    new Promise((done) => {
      const image = new Image()
      image.onerror = done
      image.onload = () => {
        const k = Math.max((w * scale) / image.width, (h * scale) / image.height)
        put(canvasTexture(Math.round(w * scale), Math.round(h * scale), (c, cw, ch) => {
          c.imageSmoothingQuality = 'high'
          c.drawImage(image, (cw - image.width * k) / 2, (ch - image.height * k) / 2, image.width * k, image.height * k)
        }))
        done()
      }
      image.src = url
    })
  return g
}

// Dua gapura kembar di kiri-kanan jalan. Sengaja tanpa palang, supaya kamera tidak terhalang.
function gate() {
  const g = new THREE.Group()
  for (const s of [-1, 1]) {
    g.add(outlined(box(1.1, 2.8, 1.1, RED, 3.4 * s, 1.4, 0), 0.06), box(1.25, 0.22, 1.25, GOLD, 3.4 * s, 2.85, 0))
    const roof = atap(1.1, 0.95, 0.6, 0.75)
    roof.position.set(3.4 * s, 2.95, 0)
    g.add(roof)
  }
  return g
}

function gunungan(h) {
  const g = new THREE.Group()
  const outer = extrude(KAYON, h * 0.625, 0.16, GOLD)
  const inner = extrude(KAYON, h * 0.5, 0.2, RED)
  inner.position.y = h * 0.1
  g.add(outer, inner)
  return g
}

// Tabir pelaminan Minang: kain songket berbingkai emas di bawah satu gonjong.
function tabir(h) {
  const g = new THREE.Group()
  const w = h * 0.5
  g.add(outlined(box(w + 0.24, h * 0.62, 0.18, GOLD, 0, h * 0.31, 0)), box(w, h * 0.57, 0.24, songket('#b3262b'), 0, h * 0.31, 0))
  const top = extrude(gonjongRow(1), w * 1.35, 0.3, GOLD)
  top.position.y = h * 0.6
  const inner = extrude(gonjongRow(1), w * 1.1, 0.36, RED)
  inner.position.y = h * 0.6
  g.add(top, inner)
  return g
}

// Limas terpancung: balok yang sisi atasnya mengecil. Dipakai untuk atap Jawa.
function limas(w, d, w2, d2, h, color) {
  const geo = new THREE.BoxGeometry(w, h, d)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    if (pos.getY(i) > 0) pos.setXYZ(i, (pos.getX(i) * w2) / w, h / 2, (pos.getZ(i) * d2) / d)
  }
  geo.computeVertexNormals()
  return outlined(mesh(geo, color), 0.04)
}

let tiles
function genteng() {
  if (!tiles) {
    const map = canvasTexture(256, 256, (g, w) => {
      g.fillStyle = '#7a3a22'
      g.fillRect(0, 0, w, w)
      for (let y = 0; y < 5; y++) {
        for (let x = -1; x < 5; x++) {
          g.fillStyle = (x + y) % 2 ? '#a2532f' : '#934828'
          g.beginPath()
          g.roundRect(x * 52 + (y % 2) * 26, y * 52 - 14, 49, 60, [0, 0, 24, 24])
          g.fill()
        }
      }
    })
    map.wrapS = map.wrapT = THREE.RepeatWrapping
    map.repeat.set(6, 2)
    tiles = new THREE.MeshToonMaterial({ map })
  }
  return tiles
}

// Joglo: atap bertingkat di atas saka, dengan gebyok ukir di belakangnya.
function joglo() {
  const g = new THREE.Group()
  const JATI = 0x6b3a1e
  g.add(outlined(box(13.5, 0.5, 6.2, 0xd8bd92, 0, 0.25, 0)), box(5, 0.25, 0.9, 0xc9a877, 0, 0.13, 3.4))
  for (const x of [-5.6, -2.1, 2.1, 5.6]) {
    g.add(outlined(cyl(0.2, 0.24, 3.5, JATI, x, 2.2, 2.4)), box(0.62, 0.35, 0.62, GOLD, x, 0.66, 2.4), box(0.6, 0.25, 0.6, GOLD, x, 3.75, 2.4))
  }
  g.add(outlined(box(12, 3.4, 0.3, JATI, 0, 2.2, -0.6)))
  for (const x of [-4.7, -3, 3, 4.7]) {
    g.add(box(1.4, 2.7, 0.1, GOLD, x, 2.1, -0.42), box(1.2, 2.5, 0.12, 0x8a4f2a, x, 2.1, -0.41))
    // Ukiran: ketupat bersusun.
    for (const y of [1.35, 2.1, 2.85]) {
      const carve = mesh(new THREE.OctahedronGeometry(0.34), GOLD, x, y, -0.35)
      carve.scale.z = 0.2
      g.add(carve)
    }
  }
  g.add(box(3, 3.1, 0.12, GOLD, 0, 2.1, -0.42), box(2.6, 2.8, 0.14, 0x3d2012, 0, 1.95, -0.41))
  g.add(outlined(box(13.8, 0.35, 6.6, JATI, 0, 4.05, 0)), box(13.9, 0.1, 6.7, GOLD, 0, 3.88, 0))
  const eave = limas(15.6, 8.2, 8.8, 3.6, 1.3, genteng())
  eave.position.y = 4.85
  const peak = limas(8.8, 3.6, 6, 0.8, 2.3, genteng())
  peak.position.y = 6.65
  g.add(eave, peak, box(8.9, 0.14, 3.7, GOLD, 0, 5.5, 0), outlined(box(6.4, 0.3, 0.7, GOLD, 0, 7.9, 0)))
  for (const x of [-3.2, 3.2]) g.add(cone(0.24, 0.8, GOLD, x, 8.3, 0))
  return g
}

// Gapura bata bertingkat dengan atap limas.
function gapuraJawa() {
  const g = new THREE.Group()
  const BATA = 0xb5573a
  for (const s of [-1, 1]) {
    const x = 3.4 * s
    g.add(outlined(box(1.5, 0.5, 1.4, 0xd8bd92, x, 0.25, 0)), outlined(box(1.1, 2.1, 1.05, BATA, x, 1.5, 0)))
    g.add(box(1.3, 0.2, 1.25, GOLD, x, 2.6, 0), box(1.5, 0.22, 1.4, BATA, x, 2.8, 0))
    const roof = limas(1.9, 1.7, 0.4, 0.4, 0.9, genteng())
    roof.position.set(x, 3.35, 0)
    g.add(roof, ball(0.16, GOLD, x, 3.92, 0))
  }
  return g
}

// Panggung, latar, dan pasangan mempelai untuk satu adat.
function pelaminan(adat, actors) {
  const g = new THREE.Group()
  const people = []
  const jawa = adat === 'jawa'
  const house = jawa ? merge(joglo()) : rumahGadang()
  house.position.z = -7.5
  g.add(house)
  if (!jawa) {
    for (const x of [-9.6, 9.6]) {
      const barn = rangkiang()
      barn.position.set(x, 0, -8)
      g.add(barn)
    }
  }
  g.add(outlined(box(6, 0.35, 2.6, jawa ? 0x6b3a1e : RED, 0, 0.18, -1), 0.06), box(6.1, 0.08, 2.7, GOLD, 0, 0.39, -1))
  g.add(box(4.6, 0.04, 1.9, jawa ? 0x8a4f2a : RED, 0, 0.44, -1))
  Object.values(COUPLES[adat]).forEach((spec, i) => {
    const person = makePerson(spec)
    person.position.set(i ? 1.05 : -1.05, 0.45, -0.9)
    person.rotation.y = i ? -0.14 : 0.14 // sedikit saling menghadap
    person.scale.setScalar(1.12)
    people.push(person)
    actors[i + (jawa ? 2 : 0)] = person
  })
  for (const x of [-3.9, 3.9]) {
    const side = jawa ? gunungan(3.8) : rangkiang()
    side.position.set(x, 0, -1.3)
    if (!jawa) side.scale.setScalar(0.85) // rangkiang yang sama dengan yang di samping rumah gadang
    g.add(side)
    // Pot tanaman berbunga di kakinya.
    for (const dx of [-0.6, 0.6]) {
      g.add(outlined(cyl(0.26, 0.19, 0.4, jawa ? 0x8a4f2a : GOLD, x + dx, 0.2, -0.7), 0.02))
      for (let k = 0; k < 9; k++) {
        const a = k * 2.4
        const leaf = cone(0.09, 0.6, k % 2 ? 0x3f9f5c : 0x62bd62, x + dx + Math.cos(a) * 0.13, 0.62, -0.7 + Math.sin(a) * 0.13, 6)
        leaf.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5)
        g.add(leaf, ball(0.05, k % 3 ? 0xe8566f : IVORY, x + dx + Math.cos(a) * 0.27, 0.86, -0.7 + Math.sin(a) * 0.27))
      }
    }
  }
  const still = merge(g)
  still.add(...people)
  return still
}

// Benda khas tiap tempat. Mengembalikan daftar penghalang relatif terhadap tempatnya.
// Benda yang berbeda menurut adat dicatat di variants, lalu ditampilkan salah satunya.
// Papan naskah masuk ke boards, supaya tulisannya bisa diganti.
function decorate(id, g, variants, actors, boards, guest) {
  const solid = []
  const hang = (part, x, y, z, w, h) => {
    const b = papan(w, h, naskah(id, part, guest))
    b.position.set(x, y, z)
    g.add(b)
    return b
  }
  const picture = (src, part, w, h) => {
    const f = photo(w, h)
    boards.photos.push({ id, part, src, load: f.userData.load, sharp: false })
    return f
  }
  const either = (bangun) => {
    const pair = { minang: nanti(() => bangun('minang')), jawa: nanti(() => bangun('jawa')) }
    g.add(pair.minang, pair.jawa)
    variants.push(pair)
  }
  const block = (x, z, r) => solid.push({ x, z, r })

  if (id === 'gerbang') {
    either((adat) => merge(adat === 'jawa' ? gapuraJawa() : gate()))
    hang(0, PLANG, 2, 0, 2.5, 2.7)
    for (const x of [-0.9, 0, 0.9]) {
      if (x) g.add(outlined(cyl(0.09, 0.11, 1.2, WOOD, PLANG + x, 0.5, -0.1)))
      block(PLANG + x, 0, 0.5)
    }
    // Tanggal akad di tiang kiri, resepsi di tiang kanan.
    GATES.forEach((x, i) => {
      const b = papan(1.45, 1.95, naskah(id, i + 1, guest), 480)
      b.position.set(x, 1.6, 0.72)
      g.add(b)
      block(x, 0, 0.6)
    })
  } else if (id === 'mempelai') {
    // Dipotong dari satu foto. Mempelai pria di kiri, supaya keduanya tetap saling menatap.
    ;['wanita', 'pria'].forEach((who, i) => {
      const x = i ? -1.3 : 1.3
      const f = picture(`/img/mempelai-${who}.webp`, i, 2, 2.9)
      f.position.set(x, 2.5, 0)
      g.add(f, cyl(0.1, 0.12, 1.1, WOOD, x, 0.55, -0.1), outlined(ball(0.22, 0xe8566f, x, 4.2, 0)))
      hang(i, x, 0.6, 0.12, 2.25, 0.95)
      block(x, 0, 0.8)
    })
  } else if (id === 'acara') {
    boards.acara = hang(0, 0, 2.6, 0, 4.1, 3.1)
    for (const x of [-1.5, 1.5]) g.add(outlined(cyl(0.14, 0.16, 1.2, WOOD, x, 0.6, -0.15)), outlined(ball(0.24, RED, x, 4.4, -0.15)))
    for (const x of [-1.5, 0, 1.5]) block(x, -0.15, 0.7)
  } else if (id === 'ayat') {
    either((adat) => merge(adat === 'jawa' ? gunungan(4.8) : tabir(4.6)))
    g.add(outlined(cyl(1.7, 1.9, 0.3, WOOD, 0, 0.15, 0)))
    hang(0, 0, 2.55, 0.42, 3, 4)
    block(0, 0, 1.6)
  } else if (id === 'kisah') {
    // Tiga babak cerita di bawah satu atap: lukisan di atas, tulisannya di bawah.
    g.add(rangkaKisah())
    for (const i of [0, 1, 2]) hang(i, (i - 1) * JARAK, 1.42, 0.02, 1.76, 1.86)
    either((adat) => {
      const roof = new THREE.Group()
      if (adat === 'jawa') {
        const [bawah, atas] = [limas(8.4, 2, 6, 1, 0.6, genteng()), limas(6, 1, 4.6, 0.3, 0.7, genteng())]
        bawah.position.y = 4.35
        atas.position.y = 5
        roof.add(bawah, atas, box(8.5, 0.1, 2.05, GOLD, 0, 4.05, 0), box(4.8, 0.14, 0.4, GOLD, 0, 5.38, 0))
      } else {
        const gonjong = atap(4, 0.95, 0.55, 0.85)
        gonjong.position.y = 4.05
        roof.add(gonjong)
      }
      return merge(roof)
    })
    const title = sign(story.title, 3)
    title.position.set(0, 4.12, 1.12)
    g.add(title)
    for (const x of [-3, -2, -1, 0, 1, 2, 3]) block(x, 0, 0.6)
  } else if (id === 'galeri') {
    FRAMES.forEach(([x, y, w, h], i) => {
      const f = picture(gallery[i].src, i + 1, w, h)
      f.position.set(x, y, 0)
      g.add(f)
    })
    // Tiang dan palang penyangga, dengan papan nama di petak yang tersisa.
    for (const x of [-5.55, -3.4, -1.7, 0.4, 2.12, 3.85, 6]) {
      g.add(cyl(0.07, 0.09, 4.5, WOOD, x, 2.25, -0.2), ball(0.13, GOLD, x, 4.55, -0.2))
      block(x, -0.1, 0.45)
    }
    for (const y of [1, 4.35]) g.add(box(11.7, 0.12, 0.12, WOOD, 0.22, y, -0.2))
    const name = sign('Galeri Kami', 1.9)
    name.position.set(4.9, 1.9, 0.02)
    g.add(name)
    for (const x of [-4.45, -2.55, -0.65, 1.25, 3, 4.9]) block(x, -0.1, 0.5)
  } else if (id === 'lokasi') {
    g.add(outlined(cyl(0.18, 0.22, 3.6, WOOD, 0, 1.8, 0)))
    ;['Rumah Mempelai', 'Pasia Tiku'].forEach((t, i) => {
      const s = sign(t, 2.9)
      s.position.set(i ? -0.3 : 0.3, 3.1 - i * 0.85, 0.24)
      s.rotation.z = i ? 0.06 : -0.06
      g.add(s)
    })
    const tip = outlined(cone(0.55, 1.1, 0xe0402f, 0, 4.6, 0), 0.05)
    tip.rotation.x = Math.PI
    g.add(tip, outlined(ball(0.6, 0xe0402f, 0, 5.3, 0), 0.05), ball(0.22, IVORY, 0, 5.35, 0.48))
    hang(0, 0, 1.25, 0.32, 3, 1.1)
    for (const x of [-1, 0, 1]) block(x, 0, 0.5)
  } else if (id === 'hadiah') {
    for (const [x, y, s, c] of [[-0.95, 0, 1.6, 0xe8566f], [0.95, 0, 1.25, 0x3f9c82], [-0.75, 1.6, 0.85, 0xf29a3f]]) {
      g.add(outlined(box(s, s, s, c, x, y + s / 2, 0), 0.05))
      g.add(box(s * 0.2, s + 0.05, s + 0.05, IVORY, x, y + s / 2, 0), box(s + 0.05, s * 0.2, s + 0.05, IVORY, x, y + s / 2, 0))
      for (const side of [-1, 1]) g.add(ball(s * 0.16, IVORY, x + side * s * 0.14, y + s + 0.08, 0))
    }
    // Plang di belakang kado, lalu kartu rekening di depan tiap kado.
    hang(0, 0, 3.6, -0.75, 3.2, 1.9)
    for (const x of [-1.4, 1.4]) g.add(outlined(cyl(0.09, 0.11, 2.7, WOOD, x, 1.35, -0.85)))
    hang(1, -0.95, 0.72, 0.95, 1.6, 1.1)
    hang(2, 0.95, 0.6, 0.78, 1.35, 0.95)
    block(-0.95, 0.1, 1.05)
    block(0.95, 0, 0.9)
  } else if (id === 'prasmanan') {
    boards.meja = {}
    either((adat) => (boards.meja[adat] = meja(adat)))
    g.add(...tempatSampah())
    hang(0, 0, 2.72, -0.62, 2.9, 0.9)
    for (const x of [-1.5, -0.5, 0.5, 1.5]) block(x, -0.05, 0.75)
    block(...TEMPAT_SAMPAH, 0.35)
  } else if (id === 'penutup') {
    either((adat) => pelaminan(adat, actors))
    for (let x = -6; x <= 6; x += 2) block(x, -7.5, 2.4)
    block(0, -3.6, 1) // tangga
    for (const x of [-9.6, 9.6]) block(x, -8, 1)
    for (const x of [-3.9, -2, 0, 2, 3.9]) block(x, -1, 1.2)
    // Hanya muncul saat didekati, supaya kedua mempelai tidak tertutup.
    boards.penutup = hang(0, 0, 0.98, 1.9, 3.3, 1.5)
    boards.penutup.rotation.x = -0.4
    boards.penutup.visible = false
  }
  const plain = new THREE.Group()
  const own = g.children.filter((o) => o !== boards.penutup && !variants.some((v) => Object.values(v).includes(o)))
  if (own.length) g.add(merge(plain.add(...own)))
  return solid
}

// Kelopak bunga berjatuhan di seluruh pelataran, lebih rapat di bawah pohon berbunga.
// Tempat gugurnya tetap di peta, jadi karakter berjalan melewatinya.
function petals(scene) {
  const trees = TREES.filter(([, , flowering]) => flowering)
  const fall = (x, z, top) => ({ x, z, top, p: Math.random() * 6 })
  const seeds = [
    ...Array.from({ length: 260 }, () => {
      const a = Math.random() * Math.PI * 2
      const r = Math.sqrt(Math.random()) * 30
      return fall(Math.sin(a) * r - 4, Math.cos(a) * r, 6 + Math.random() * 3)
    }),
    ...trees.flatMap(([x, z]) => Array.from({ length: 25 }, () => fall(x + Math.random() * 3 - 1.5, z + Math.random() * 3 - 1.5, 2.6 + Math.random() * 1.6))),
  ]
  const inst = new THREE.InstancedMesh(
    new THREE.CircleGeometry(0.15, 6),
    new THREE.MeshBasicMaterial({ color: 0xffb3bd, side: THREE.DoubleSide }),
    seeds.length,
  )
  inst.frustumCulled = false
  scene.add(inst)
  const dummy = new THREE.Object3D()
  return (t, eye) => {
    seeds.forEach(({ x, z, top, p }, i) => {
      const y = top - ((p * 3 + t * 0.9) % top)
      // Terbawa angin ke timur selama jatuh.
      dummy.position.set(x + (top - y) * 1.2 + Math.sin(t + p) * 0.6, y, z + Math.cos(t * 0.8 + p) * 0.3)
      dummy.rotation.set(t + p, p, t * 0.7)
      // Muncul dan mendarat perlahan. Yang tepat di depan kamera dikecilkan supaya tidak menutupi layar.
      dummy.scale.setScalar(Math.max(0, Math.min(1, (top - y) * 3, y * 4, (dummy.position.distanceTo(eye) - 2) / 4)))
      dummy.updateMatrix()
      inst.setMatrixAt(i, dummy.matrix)
    })
    inst.instanceMatrix.needsUpdate = true
  }
}

// Butiran kecil (debu, konfeti, kembang api) dari satu kumpulan yang dipakai berulang.
function particles(scene) {
  const N = 260
  const inst = new THREE.InstancedMesh(new THREE.CircleGeometry(0.13, 10), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, fog: false }), N)
  inst.frustumCulled = false
  inst.visible = false // tidak dihitung maupun digambar selama tidak ada percikan
  scene.add(inst)
  const color = new THREE.Color()
  const dummy = new THREE.Object3D()
  const pool = Array.from({ length: N }, () => ({ p: new THREE.Vector3(), v: new THREE.Vector3(), life: 0, max: 1, gravity: 0, grow: 0, size: 0 }))
  pool.forEach((_, i) => inst.setColorAt(i, color.set(0xffffff)))
  let at = 0
  const emit = (pos, tint, { up = 1, spread = 1, life = 0.5, gravity = 0, grow = 1.5, size = 1, burst = 0 }) => {
    at = (at + 1) % N
    const q = pool[at]
    q.p.copy(pos)
    if (burst) q.v.randomDirection().multiplyScalar(burst * (0.7 + Math.random() * 0.3))
    else q.v.set((Math.random() - 0.5) * spread, up * (0.5 + Math.random() * 0.5), (Math.random() - 0.5) * spread)
    Object.assign(q, { life, max: life, gravity, grow, size })
    inst.setColorAt(at, color.set(tint))
    inst.instanceColor.needsUpdate = true
    inst.visible = true
  }
  const update = (dt, camera) => {
    if (!inst.visible) return
    let alive = false
    dummy.quaternion.copy(camera.quaternion)
    pool.forEach((q, i) => {
      q.life -= dt
      alive ||= q.life > 0
      q.v.y -= q.gravity * dt
      q.p.addScaledVector(q.v, dt)
      q.size *= 1 + q.grow * dt
      dummy.position.copy(q.p)
      // Mengecil di akhir umurnya.
      dummy.scale.setScalar(q.life > 0 ? q.size * Math.min(1, (q.life / q.max) * 2.5) : 0)
      dummy.updateMatrix()
      inst.setMatrixAt(i, dummy.matrix)
    })
    inst.instanceMatrix.needsUpdate = true
    inst.visible = alive
  }
  return { emit, update }
}

// Mengejar sasaran seperti pegas teredam: mulai dan berhentinya sama-sama lembut.
const chase = (pos, speed, goal, time, dt) => {
  const o = 2 / time
  const x = o * dt
  const e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x)
  for (const k of ['x', 'y', 'z']) {
    const gap = pos[k] - goal[k]
    const pull = (speed[k] + o * gap) * dt
    speed[k] = (speed[k] - o * pull) * e
    pos[k] = goal[k] + (gap + pull) * e
  }
}

// Papan hitung mundur beratap adat yang melayang di atas galeri. Titik nolnya di tengah papan.
function papanJam(variants) {
  const g = new THREE.Group()
  const map = textTexture(1024, 288, jam)
  const layar = mesh(new THREE.PlaneGeometry(9.6, 2.7), new THREE.MeshBasicMaterial({ map }))
  const atapnya = (jawa) => {
    const roof = new THREE.Group()
    if (jawa) {
      const bawah = limas(11, 1.7, 8, 0.4, 0.9, genteng())
      bawah.position.y = 0.45
      roof.add(bawah, box(11.1, 0.12, 1.75, GOLD, 0, 0, 0), box(8.2, 0.16, 0.45, GOLD, 0, 0.95, 0))
    } else roof.add(atap(5.1, 0.85, 0.55, 0.9))
    roof.position.set(0, 1.55, -0.25)
    const jadi = merge(new THREE.Group().add(roof))
    jadi.traverse((o) => (o.castShadow = false))
    return jadi
  }
  const pair = { minang: nanti(() => atapnya(false)), jawa: nanti(() => atapnya(true)) }
  variants.push(pair)
  const bingkai = outlined(box(9.9, 3, 0.2, GOLD, 0, 0, -0.11), 0.06)
  g.add(bingkai, layar, pair.minang, pair.jawa)
  g.traverse((o) => (o.castShadow = o.receiveShadow = false))
  return { g, layar, tulis: map.userData.redraw }
}

export function createWorld(canvas, { reduced, guest, awal, onNear, onSpot, onPhoto, onHold, onHoldTeman, onLaid, onReach, onBuka, onJauh, onAntre, onCouple, onMelati, onTimang, onJam, sound, suara }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
  renderer.debug.checkShaderErrors = false // pemeriksaannya menahan layar lama saat pertama kali menggambar
  // HP mulai dari ketajaman sedang; layar kecil tidak memperlihatkan bedanya.
  let ratio = Math.min(devicePixelRatio, matchMedia('(pointer: coarse)').matches ? 1.6 : 2)
  renderer.setPixelRatio(ratio)
  renderer.shadowMap.enabled = true
  // Bayangan hanya dari benda diam, jadi cukup dihitung sekali untuk tiap adat.
  renderer.shadowMap.autoUpdate = false
  const scene = new THREE.Scene()
  const bayanganBulat = bayanganTokoh(scene)
  scene.matrixAutoUpdate = false // akar yang diam tidak memaksa semua benda dihitung ulang tiap bingkai
  scene.fog = new THREE.Fog(HORIZON, 110, 520)
  scene.add(new THREE.HemisphereLight(0xfff4e4, 0xa9936a, 1.85))
  const sun = new THREE.DirectionalLight(0xffe2bc, 1.45)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.radius = 4
  sun.shadow.normalBias = 0.03
  const sc = sun.shadow.camera
  sc.left = sc.bottom = -30
  sc.right = sc.top = 30
  sc.far = 90
  sun.position.set(-14, 42, 16.8)
  sun.shadow.bias = -0.0005
  scene.add(sun, sun.target)

  const camera = new THREE.PerspectiveCamera(45, 1, 0.5, 600)
  const colliders = []
  const variants = []
  const actors = []
  const boards = { photos: [] }
  const animate = scenery(scene, colliders, PLACES, { reduced, variants })

  const markers = PLACES.map((p) => {
    let label = null
    const g = new THREE.Group()
    g.position.set(p.x, 0, p.z)
    colliders.push(...decorate(p.id, g, variants, actors, boards, guest).map((c) => ({ x: p.x + c.x, z: p.z + c.z, r: c.r, milik: p.id })))
    // Cincin di tanah menandai tempat yang bisa dibuka.
    const glow = new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.7, depthWrite: false })
    const ring = mesh(new THREE.RingGeometry(1.1, 1.3, 56), glow, 0, 0.07, p.ring)
    ring.rotation.x = -Math.PI / 2
    g.add(ring)
    if (p.box && p.id !== 'penutup') {
      label = sign(p.name, 2.5)
      label.position.set(0, 0.45, p.ring + 1.9)
      label.rotation.x = -0.75
      g.add(label)
    }
    scene.add(g)
    return { ...p, group: g, label, ring, glow, x: p.x, z: p.z + p.ring, done: false }
  })

  const layang = papanJam(variants)
  layang.g.visible = false
  scene.add(layang.g)

  // Penunjuk arah di bawah karakter, mengarah ke tempat berikutnya.
  const arrow = new THREE.Group()
  const head = cone(0.3, 0.6, new THREE.MeshBasicMaterial({ color: GOLD }), 0, 0, 1.25, 3)
  head.rotation.x = Math.PI / 2
  head.scale.z = 0.25
  outlined(head, 0.06)
  arrow.add(head)
  arrow.visible = false
  scene.add(arrow)

  // Bingkai foto bersama: muncul di depan pelaminan setelah pemotretan.
  const frame = photo(2.4, 3)
  frame.position.set(0, 2.45, -13 + 1.4)
  frame.visible = false
  scene.add(frame)
  let framed = 0
  let acara = 0 // bagian yang tertulis di papan acara

  const shower = reduced ? null : petals(scene)
  const fx = particles(scene)
  const kertas = konfeti(scene)
  const bayang = () => (renderer.shadowMap.needsUpdate = true)
  const life = createLife(scene, { capai: (p) => capai(p), hadap: () => hadap(), onTangkap: (ayam) => menghadapi(ayam), colliders, markers, fx, reduced, guest, variants, sound, suara, bayang, onMelati, onCouple, onTimang })
  const buffet = PLACES.find((p) => p.id === 'prasmanan')
  const bin = new THREE.Vector3(buffet.x + TEMPAT_SAMPAH[0], 0.8, buffet.z + TEMPAT_SAMPAH[1])
  // Arah yang memperlihatkan bawaan orang: ke kamera, atau ke depan bila kameranya adalah mata pemain sendiri. `layar` = selalu ke kamera.
  const hadap = (layar) => (kamera.id === 'mata' && !layar ? arah : arah + Math.PI)
  const food = jamuan(scene, { capai: (p) => capai(p), fx, reduced, colliders, sound, onHold, onLaid, bin, hadap })
  const foodTeman = jamuan(scene, { fx, reduced, colliders, sound, onHold: onHoldTeman, onLaid() {}, bin, hadap }) // yang dibawa partner
  let lapar = 0 // jeda sebelum partner menyuap lagi
  let adat = awal.adat
  const tampilkan = (id) => {
    for (const v of variants) {
      v[id].userData.bangun?.()
      for (const key in v) v[key].visible = key === id
    }
  }
  tampilkan(adat)
  let picked = 0 // hidangan yang sedang ditunjuk di meja
  const velocity = new THREE.Vector2()
  let rise = 0 // laju naik saat melompat
  let salam = 0 // sisa waktu memberi salam
  let rockets = 0
  let fuse = 0
  let stride = 0 // jarak sejak debu terakhir
  let squash = 0
  let spring = 0
  let dancing = 0 // sisa waktu menari
  let dance = 0
  let maju = 0 // selisih fase tari pemain dari para penari, supaya geraknya bisa diganti
  let antre = null // { rute, n, t, teman } langkah ke berapa dalam antrean, dan antrean partnernya
  let reach = '' // keadaan terakhir yang dikabarkan ke tombol
  let place = null // tempat berkegiatan khusus di dekat pemain
  let shot = null // yang sedang didekati kamera
  const geser = { x: 0, y: 0 } // pandangan yang digeser jari dari tengah bagian itu
  let dekat = 1 // di bawah 1 berarti diperbesar
  let pegang = false
  let balik = null // papan yang sedang dibalik seperti halaman
  const wall = PLACES.find((p) => p.id === 'galeri')
  let panel = 0 // tinggi baris tombol di bawah layar
  let raised = 0 // panel yang sedang dipakai gambar
  let zoom = 0
  let asleep = false // tertutup menu: tidak perlu digambar
  let dirty = false

  const pilihan = [] // karakter pemain dan partnernya, beserta rupa yang membentuknya
  const dandani = (rupa) => {
    for (const i of [0, 1]) {
      const kunci = rupa[i] && JSON.stringify(rupa[i])
      const lama = pilihan[i]
      if (lama?.kunci === kunci) continue
      pilihan[i] = rupa[i] && { kunci, tokoh: makePerson(spesifikasi(rupa[i])) }
      if (pilihan[i]) {
        const { tokoh } = pilihan[i]
        scene.add(tokoh)
        if (lama) {
          tokoh.position.copy(lama.tokoh.position)
          tokoh.rotation.copy(lama.tokoh.rotation)
        } else if (player) dampingi(tokoh)
      }
      if (i) {
        teman = pilihan[1]?.tokoh ?? null
        foodTeman.carry(teman)
      }
      else {
        aku = pilihan[0].tokoh
        if (player) player = aku
        food.carry(aku)
        life.carry(aku)
      }
      if (lama) buang(lama.tokoh)
    }
  }
  const pasangan = createPasangan()
  const dampingi = (tokoh) => {
    const { x, z } = pasangan.samping(player.position, player.rotation.y)
    tokoh.position.set(x, 0, z)
    tokoh.rotation.y = player.rotation.y
  }

  let player = null // karakter pemain selama ia berjalan; kosong di ruang rias
  let aku = null
  let teman = null // partnernya, bila ada
  let faseTeman = 0
  let lajuTeman = 0
  let rias = null // { siapa, bagian, atas, bawah } yang sedang didandani, dan tinggi kartu yang menutupi layar
  let semula = null // tempat pemain sebelum masuk ruang rias
  dandani(awal.rupa)
  let paused = false
  let near = null
  let phase = 0
  let amount = 0
  const input = { x: 0, y: 0 } // joystick
  const keys = new Set()
  // Kamera pilihan tamu. `arah` = sudut pandangnya di tanah; hanya kamera yang ikut berputar yang mengubahnya.
  let kamera = KAMERA[0]
  let arah = Math.PI
  let sisiSelatan = null
  let lirik = -1 // sisa waktu mata melirik hidangan yang sedang disantap
  let belokan = 0 // laju berbelok
  const lihat = { x: 0, y: 0 } // menoleh dan mendongak dari arah badan, tanpa menggerakkan badannya
  const rumah = colliders.filter((c) => c.milik === 'penutup')
  const papanTinggi = Object.fromEntries(PLACES.map(({ id }) => [id, colliders.filter((c) => c.milik === id)]))
  // Badannya berputar ke arah yang sedang dilihat, tanpa menggeser pandangannya.
  const luruskan = (ke = arah + lihat.x) => {
    if (kamera.id !== 'mata') return
    if (jejak) jejak.arah += ke - arah
    lihat.x -= ke - arah
    arah = ke
  }
  // Menangkap ayam dari mata sendiri: badan dan pandangannya beralih ke ayam itu.
  const menghadapi = (ayam) => {
    if (kamera.id !== 'mata') return
    luruskan(Math.atan2(ayam.x - player.position.x, ayam.z - player.position.z))
    lihat.x = lihat.y = 0
  }
  let jejak = null // tempat dan arah pemain pada bingkai sebelumnya, untuk kamera yang terkunci padanya
  const searah = () => {
    arah = kamera.putar ? player.rotation.y : Math.PI
    lihat.x = lihat.y = belokan = 0
  }
  // Menari dilihat dari luar, supaya geraknya tampak.
  const dariMata = () => kamera.id === 'mata' && dancing <= 0 && !shot && !antre && !!player
  const look = new THREE.Vector3()
  const want = new THREE.Vector3()
  const wantPos = new THREE.Vector3()
  const lookSpeed = new THREE.Vector3()
  const posSpeed = new THREE.Vector3()

  const lensa = () => (dariMata() ? 13 : 0) + (camera.aspect < 0.8 ? 58 : 45)
  const resize = () => {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    dirty = true
    camera.aspect = w / h
    camera.fov = lensa()
    camera.updateProjectionMatrix()
  }
  // Mengubah ukuran mengosongkan kanvas, jadi dikerjakan tepat sebelum bingkai berikutnya digambar. Kalau tidak, layar berkedip.
  let stale = false
  const ro = new ResizeObserver(() => (stale = dirty = true))
  ro.observe(canvas)

  // Satu langkah menyalami mempelai, untuk pemain lalu partnernya. Mereka dijalankan sendiri, tanpa tombol.
  const menyalami = (dt) => {
    amount += ((mengantre(player, antre, dt) ? 0.7 : 0) - amount) * Math.min(1, dt * 12)
    if (antre?.teman) lajuTeman += ((mengantre(teman, antre.teman, dt) ? 0.7 : 0) - lajuTeman) * Math.min(1, dt * 12)
  }
  // Mengembalikan true selama ia sedang berjalan.
  const mengantre = (orang, q, dt) => {
    const partner = q !== antre
    const s = q.rute[q.n]
    if (!s) return false
    const p = orang.position
    const next = () => {
      q.n++
      q.t = 0
    }
    const face = (angle) => (orang.rotation.y += Math.atan2(Math.sin(angle - orang.rotation.y), Math.cos(angle - orang.rotation.y)) * (1 - Math.exp(-dt * 11)))
    const first = !q.t
    q.t += dt
    if (s.ke) {
      const dx = s.ke[0] - p.x
      const dz = s.ke[1] - p.z
      const len = Math.hypot(dx, dz)
      const move = Math.min(len, 4.6 * dt)
      if (len > 0.02) {
        p.x += (dx / len) * move
        p.z += (dz / len) * move
        face(Math.atan2(dx, dz))
      } else next()
      if (partner) faseTeman += move * 2.2
      else phase += move * 2.2
    } else if (s.tunggu) {
      face(Math.PI)
      if (antre.n >= s.tunggu) next()
    } else if (s.pose) {
      face(q.teman ? 2.2 : 0.2)
      if (q.t > 0.6 && !q.teman?.rute[q.teman.n]) selesai()
    } else {
      const pria = s.salaman === 1
      const x = pria ? 1.05 : -1.05
      face(pria ? -Math.PI / 2 : Math.PI / 2)
      if (first && partner) {
        if (!pria) {
          onAntre('partner')
          life.couple(x, 'Terima kasih sudah datang berdua!')
          sound(2)
        }
      } else if (first) {
        onAntre(pria ? 'pria' : 'wanita')
        life.couple(x, pria ? (guest.length > 16 ? 'Terima kasih sudah datang!' : `Terima kasih, ${guest}!`) : 'Mohon doanya, ya!')
        sound(pria ? 1 : 2)
      }
      if (q.t > 1.9 && q.t - dt <= 1.9) {
        life.hearts(new THREE.Vector3(x, 0, -13.4), 2.9)
        sound(4)
      }
      if (q.t > LAMA_SALAMAN) next()
    }
    // Naik dan turun panggung pelaminan.
    p.y += ((p.z < -12.7 ? 0.45 : 0) - p.y) * Math.min(1, dt * 14)
    return !!s.ke
  }
  const selesai = () => {
    antre = null
    player.position.set(-2.5, 0, -12.5)
    player.rotation.y = 0.2
    amount = lajuTeman = 0
    searah()
    if (teman) dampingi(teman)
    life.clear(null)
    onAntre('foto')
  }

  const goal = () => {
    if (antre) {
      // Setelah pemain selesai, kamera mengikuti partnernya.
      const { salaman } = (antre.n > 6 && antre.teman?.rute[antre.teman.n]) || antre.rute[antre.n]
      const x = salaman === undefined ? player.position.x * 0.8 : salaman ? 1.8 : -1.8
      want.set(x, 2.3, -13.6)
      wantPos.set(x * 0.85, 3.1, camera.aspect < 0.8 ? -5.2 : -7.2)
    } else if (shot) {
      // Papannya memenuhi bagian layar yang tidak tertutup tombol.
      const tan = Math.tan((camera.fov * Math.PI) / 360)
      const open = Math.max(0.15, 1 - panel / canvas.clientHeight)
      if (!pegang) dekat = Math.min(1, dekat)
      const dist = Math.min(shot.far ?? (open < 0.4 ? 13 : 9), Math.max(shot.h / (2 * tan * open * 0.84), shot.w / (2 * tan * camera.aspect * 0.9))) * dekat
      // Yang tidak muat di layar bisa digeser. Lewat dari tepinya terasa kenyal, papannya sedikit miring, lalu kembali saat dilepas.
      const batas = (v, room) => Math.max(-room, Math.min(room, v))
      const inX = batas(geser.x, Math.max(0, shot.w / 2 - dist * tan * camera.aspect))
      const inY = batas(geser.y, Math.max(0, shot.h / 2 - dist * tan * open))
      if (!pegang) Object.assign(geser, { x: inX, y: inY })
      const kenyal = (v) => v / (1 + Math.abs(v) * 0.8)
      const overX = kenyal(geser.x - inX)
      const overY = kenyal(geser.y - inY)
      want.set(shot.x + inX + overX, shot.y + inY + overY, shot.z)
      wantPos.set(shot.x + inX + overX * 2.2, Math.max(0.5, shot.y + shot.up + inY + overY * 1.7), shot.z + dist)
    } else if (player && kamera.putar) {
      const p = player.position
      const fx = Math.sin(arah)
      const fz = Math.cos(arah)
      if (dariMata()) {
        // Saat menyantap, pandangan melirik ke hidangannya.
        if (lirik > 0) {
          wantPos.set(p.x, p.y + 1.8, p.z)
          want.set(p.x + fx * 0.75, p.y + 1.1, p.z + fz * 0.75)
        } else {
          // Merunduk ke ayam yang diraih, melirik ayam di pelukan, tersentak saat melempar, dan mendongak sedikit saat ayamnya diangkat.
          const { bungkuk, ayun, peluk, lift, asal } = life.ayam.sikap()
          const maju = 0.3 * bungkuk - 0.12 * ayun
          wantPos.set(p.x + fx * maju, p.y + 1.8 - 0.7 * bungkuk - 0.08 * Math.max(0, ayun), p.z + fz * maju)
          want.setFromSphericalCoords(6, Math.PI / 2 + 0.03 - lihat.y + peluk * 0.17 - lift * 0.12 + ayun * 0.07, arah + lihat.x).add(wantPos)
          if (bungkuk) want.lerp(new THREE.Vector3(asal.x, 0.35, asal.z), bungkuk)
        }
      } else {
        const jauh = mundur(p, -fx, -fz, 6.6, rumah) // jaraknya tetap; hanya rumah adat yang bisa menahannya
        want.set(p.x + fx * 3 * (1 - dance), 1.9 - 0.6 * dance, p.z + fz * 3 * (1 - dance))
        wantPos.set(p.x - fx * jauh, 2.5 + jauh * 0.24, p.z - fz * jauh)
      }
    } else if (player) {
      const p = player.position
      const spotlight = markers.find((m) => m.id === near)
      const close = (spotlight ? 0.86 : 1) * (1 - 0.24 * dance) // mendekat saat menari
      const leadX = velocity.x * 0.26
      const leadZ = velocity.y * 0.2
      // Kamera cukup rendah supaya langit, gunung, dan laut ikut terlihat.
      const lift = (camera.aspect < 0.8 ? 2.4 : 3) + (spotlight ? 0.4 : 0)
      // Saat menari, pemainnya sendiri yang di tengah layar.
      want.set(p.x + leadX, lift + (1.1 - lift) * dance, p.z - 4 * (1 - dance) + leadZ)
      const jauh = kamera.id === 'jauh' ? 1 + 0.85 * (1 - dance) : 1
      wantPos.set(p.x + leadX * 0.5, (7.6 * close - 1.9 * dance) * jauh, p.z + 10.4 * close * jauh + leadZ * 0.5)
    } else {
      // Ruang rias: seluruh badan, atau wajahnya saja, pada bagian layar yang tidak tertutup kartu.
      const { siapa, bagian, atas, bawah, kanan = 0 } = rias ?? { siapa: 0, atas: 90, bawah: 300 }
      const wajah = WAJAH.includes(bagian)
      const bebas = 1 - kanan / (canvas.clientWidth || 1) // di layar mendatar kartunya di kanan
      const h = canvas.clientHeight || 700
      const terbuka = Math.max(0.25, 1 - (atas + bawah) / h)
      const tan = Math.tan((camera.fov * Math.PI) / 360)
      const dist = Math.min(7.6, Math.max((wajah ? 1.75 : 3.05) / (2 * tan * terbuka), (wajah || !teman ? 1.8 : 3.5) / (2 * tan * camera.aspect * bebas)))
      const x = teman ? (siapa ? SISI : -SISI) * (wajah ? 0.5 : 0.12) : 0
      const y = wajah ? 1.72 : 1.2
      want.set(x, y, RIAS)
      wantPos.set(x, y + dist * 0.1, RIAS + dist)
    }
  }
  resize()
  goal()
  camera.position.copy(wantPos)
  look.copy(want)

  // Bila HP kewalahan, ketajaman diturunkan bertahap. Bila tidak menolong (misalnya mode hemat daya), dikembalikan.
  let pace = 16
  let settle = 2500
  let before = 0
  const setRatio = (r) => {
    ratio = r
    renderer.setPixelRatio(r)
    resize()
  }
  const lighten = (raw) => {
    if (raw > 250 || document.hidden || settle === Infinity) return
    pace += (raw - pace) * 0.04
    if ((settle -= raw) > 0) return
    if (before && pace > before * 0.92) {
      setRatio(ratio / 0.8)
      settle = Infinity
      return
    }
    before = 0
    if (pace < 21) return
    if (ratio * 0.8 < 0.85) {
      settle = Infinity
      return
    }
    before = pace
    settle = 1800
    setRatio(ratio * 0.8)
  }

  // Mempelai berdiri di kelompok pelaminan, jadi titik yang ditatapnya dihitung dari sana.
  const panggung = PLACES.find((p) => p.id === 'penutup').z
  const tatapan = (p) => p && { x: p.x, y: p.y, z: p.z - panggung }

  // Jarak pemain ke sebuah titik untuk urusan menjangkau. Dari mata sendiri jarak sulit ditaksir, jadi yang ada di depan pandangan terhitung lebih dekat.
  const capai = (p) => {
    const dx = p.x - player.position.x
    const dz = p.z - player.position.z
    const d = Math.hypot(dx, dz)
    if (!dariMata()) return d
    const beda = Math.atan2(dx, dz) - arah - lihat.x
    return Math.cos(beda) > 0.6 ? Math.max(0, d - 1.7) : d
  }
  // Penanda dari mata sendiri: melingkari dan menunjuk benda yang sudah bisa diambil.
  const sasaran = new THREE.Group()
  const lingkar = mesh(new THREE.RingGeometry(0.62, 0.78, 32), new THREE.MeshBasicMaterial({ color: 0xfff3d9, transparent: true, opacity: 0.95, depthWrite: false }), 0, 0.09, 0)
  lingkar.rotation.x = -Math.PI / 2
  const tunjuk = outlined(cone(0.17, 0.34, new THREE.MeshBasicMaterial({ color: GOLD }), 0, 0, 0, 4), 0.04)
  tunjuk.rotation.x = Math.PI
  sasaran.add(lingkar, tunjuk)
  sasaran.visible = false
  scene.add(sasaran)
  const tandai = () => {
    const benda = dariMata() && (food.sasaran() ?? life.sasaran())
    sasaran.visible = !!benda
    if (!benda) return
    sasaran.position.set(benda.p.position.x, 0, benda.p.position.z)
    tunjuk.position.y = benda.y + (reduced ? 0 : Math.abs(Math.sin(t * 4)) * 0.16)
    if (!reduced) lingkar.scale.setScalar(1 + Math.sin(t * 6) * 0.06)
  }

  // Papan hitung mundur melayang di atas galeri, sedikit di belakangnya: bergeser mengikuti pemain, selalu menghadap kamera, dan naik turun pelan.
  const pusatJam = new THREE.Vector3(wall.x + 0.22, 6.9, wall.z - 1.8)
  const arahJam = new THREE.Object3D()
  const melayang = (dt) => {
    const { g } = layang
    const baru = !g.visible
    g.visible = !!player
    if (!player) return
    const { position } = arahJam
    position.copy(pusatJam)
    position.x += Math.max(-2.6, Math.min(2.6, (player.position.x - pusatJam.x) * 0.22)) * (1 - zoom)
    if (!reduced) position.y += Math.sin(t * 1.3) * 0.16
    arahJam.lookAt(camera.position)
    const k = baru || reduced ? 1 : 1 - Math.exp(-dt * 3.5) // menyusul sedikit terlambat, jadi terasa mengapung
    g.position.lerp(position, k)
    g.quaternion.slerp(arahJam.quaternion, k)
  }

  let last = performance.now()
  let span = 16
  let t = 0
  const draw = (now) => {
    const raw = now - last
    if (raw < 10) return // layar 120 Hz cukup digambar 60 kali sedetik: lebih hemat baterai dan tidak cepat panas
    last = now
    if (asleep && !dirty) return
    if (stale) resize()
    stale = false
    dirty = false
    if (!asleep) lighten(raw)
    // Selisih waktu diratakan supaya satu bingkai yang terlambat tidak terasa sebagai sentakan.
    span += (Math.min(raw, 50) - span) * 0.3
    const dt = span / 1000
    t += dt
    let next = null

    if (antre) menyalami(dt)
    else if (player && !paused) {
      const dx = input.x + (keys.has('right') ? 1 : 0) - (keys.has('left') ? 1 : 0)
      const dz = input.y + (keys.has('down') ? 1 : 0) - (keys.has('up') ? 1 : 0)
      // Kamera yang ikut berputar: dorongan ke samping membelokkan pandangan, makin jauh dorongannya makin cepat.
      const { putar } = kamera
      const samping = kamera.id === 'mata' // dari mata sendiri, kiri dan kanan berarti melangkah ke samping; menolehnya dengan menggeser layar
      // Sedikit miring saat mendorong ke depan bukan berarti ingin berbelok: jempol bergerak melengkung.
      const belok = putar && !samping ? Math.sign(dx) * Math.max(0, (Math.min(1, Math.abs(dx)) - 0.25) / 0.75) : 0
      belokan += (belok * Math.abs(belok) * 2 - belokan) * (1 - Math.exp(-dt * 10))
      const melangkah = dz || (samping && dx)
      if (melangkah && lihat.x) luruskan() // badannya menyusul ke arah yang sedang dilihat, pandangannya tetap
      arah -= belokan * dt
      if (putar && (belok || melangkah)) player.rotation.y += Math.atan2(Math.sin(arah - player.rotation.y), Math.cos(arah - player.rotation.y)) * (1 - Math.exp(-dt * 14))
      const kanan = putar && !samping ? 0 : dx
      const maju = putar && dz > 0 ? -dz * 0.6 : -dz // mundur lebih pelan
      const len = Math.hypot(kanan, maju)
      // Setengah dorong berarti setengah laju. Arahnya menurut kamera.
      let aimX = 0
      let aimZ = 0
      if (len > 0.05) {
        const rate = SPEED / Math.max(1, len)
        aimX = (Math.sin(arah) * maju - Math.cos(arah) * kanan) * rate
        aimZ = (Math.cos(arah) * maju + Math.sin(arah) * kanan) * rate
      }
      // Laju mengejar sasaran sedikit demi sedikit, jadi mulai dan berhentinya luwes.
      const ease = 1 - Math.exp(-dt * (len > 0.05 ? 8.5 : 11))
      velocity.x += (aimX - velocity.x) * ease
      velocity.y += (aimZ - velocity.y) * ease
      const speed = velocity.length()
      if (speed > 0.15) {
        const to = langkah(player.position, velocity.x * dt, velocity.y * dt, colliders)
        const moved = Math.hypot(to.x - player.position.x, to.z - player.position.z)
        player.position.x = to.x
        player.position.z = to.z
        const face = putar ? arah : Math.atan2(velocity.x, velocity.y)
        const turn = Math.atan2(Math.sin(face - player.rotation.y), Math.cos(face - player.rotation.y))
        player.rotation.y += turn * (1 - Math.exp(-dt * 11))
        // Badan miring ke dalam saat berbelok.
        player.userData.lean += (Math.max(-0.2, Math.min(0.2, -turn * 0.32)) - player.userData.lean) * Math.min(1, dt * 9)
        if (speed > 1) dancing = 0
        phase += moved * 2.2
        stride += moved
        if (stride > 1.1 && !reduced) {
          stride = 0
          if (!player.position.y) fx.emit(player.position.clone().setY(0.18), 0xf3ddb0, { up: 0.7, spread: 1.2, life: 0.45, grow: 2.4 })
        }
      } else {
        velocity.set(0, 0)
        player.userData.lean *= Math.exp(-dt * 9)
      }
      amount += (Math.min(1, speed / (SPEED * 0.6)) - amount) * Math.min(1, dt * 12)

      let found = null
      for (const m of markers) {
        const d = capai(m)
        if (d < NEAR && (!found || d < found.d)) found = { id: m.id, name: m.name, d }
      }
      if ((found?.id ?? null) !== near) {
        near = found?.id ?? null
        onNear(found)
      }
      const here = SPOTS.find((o) => Math.hypot(player.position.x - o.x, player.position.z - o.z) < o.r)?.id ?? null
      if (here !== place) {
        place = here
        onSpot(here)
      }
    } else {
      amount = 0
      velocity.set(0, 0)
    }

    life.talks.visible = !!player // di ruang rias tidak ada yang menyela
    if (teman && player && !antre) {
      const p = teman.position
      const to = pasangan.ikut(p, player.position, player.rotation.y, dt, colliders)
      const [dx, dz] = [to.x - p.x, to.z - p.z]
      const jalan = Math.hypot(dx, dz)
      const hadap = jalan > 0.4 * dt ? Math.atan2(dx, dz) : player.rotation.y
      teman.rotation.y += Math.atan2(Math.sin(hadap - teman.rotation.y), Math.cos(hadap - teman.rotation.y)) * (1 - Math.exp(-dt * 9))
      p.set(to.x, 0, to.z)
      if (jalan < 1) faseTeman += jalan * 2.2
      lajuTeman += (Math.min(1, jalan / dt / (SPEED * 0.6)) - lajuTeman) * Math.min(1, dt * 10)
    }
    if (player && !antre && (rise || player.position.y)) {
      rise -= 24 * dt
      if (life.payung.melayang()) rise = Math.max(rise, -1.6) // melayang turun
      player.position.y += rise * dt
      if (player.position.y <= 0) {
        player.position.y = rise = 0
        spring = -2.6
        if (!reduced) for (let i = 0; i < 7; i++) fx.emit(player.position.clone().setY(0.15), 0xf3ddb0, { up: 0.9, spread: 3.4, life: 0.4, grow: 2 })
      }
    }
    // Pegas kecil: badan memipih dan memantul saat mendarat.
    spring += (-squash * 190 - spring * 15) * dt
    squash += spring * dt
    if (player) {
      player.userData.squash = reduced || dariMata() ? 0 : squash // dari mata sendiri, badan yang memanjang menembus pandangan
      player.userData.blob.position.y = antre ? 0.05 : 0.05 - player.position.y
      player.userData.blob.scale.setScalar(1 / (1 + player.position.y * 0.4))
      dancing -= dt
      dance += ((dancing > 0 ? 1 : 0) - dance) * Math.min(1, dt * 6)
      if (dancing > 0 && !reduced && Math.random() < dt * 14) kertas.tabur(player.position)
      salam -= dt
      player.userData.greet += ((salam > 0 ? 1 : 0) - player.userData.greet) * Math.min(1, dt * 9)
      if (teman) {
        // Partner ikut melompat, memberi salam, dan mendarat bersama.
        const u = teman.userData
        if (!antre) teman.position.y = player.position.y
        Object.assign(u, { greet: player.userData.greet, squash: reduced ? 0 : squash })
        u.blob.position.y = 0.05 - (antre ? 0 : teman.position.y)
        u.blob.scale.copy(player.userData.blob.scale)
      }
    }
    if (frame.visible) frame.userData.putar?.(dt)
    // Bingkai foto dan plang pelaminan membesar saat muncul.
    const pop = frame.visible ? frame : boards.penutup
    if (pop.visible) {
      framed = reduced ? 1 : framed + (1 - framed) * (1 - Math.exp(-dt * 7))
      pop.scale.setScalar(Math.max(0.001, framed))
      pop.rotation.z = (1 - framed) * -0.5
    }
    life.update(dt, t, player, { dancing: dancing > 0, pace: velocity.length(), lead: life.step() + maju, renggang: dariMata() ? 2 : 1.1 })
    const dekatku = { ayam: life.ayam.state(), bola: life.bola.state(), timang: life.bola.count(), payung: life.payung.state(), kembang: life.payung.melayang(), kawan: life.canShake(), menari: dancing > 0 }
    const state = Object.values(dekatku).join()
    if (player && state !== reach) {
      reach = state
      onReach(dekatku)
    }
    if (rockets && (fuse -= dt) < 0) {
      rockets--
      fuse = 0.42
      const from = player.position
      const sky = new THREE.Vector3(from.x + (Math.random() - 0.5) * 13, 7.5 + Math.random() * 3, from.z - 11 - Math.random() * 5)
      const tint = [0xffe08a, 0xff7d94, 0x9ff0c0, 0xffffff][rockets % 4]
      for (let i = 0; i < 40; i++) fx.emit(sky, i % 4 ? tint : 0xffffff, { burst: 5, life: 1.2, gravity: 2.6, grow: 0, size: 1.2 })
      sound(rockets % 10)
    }

    fx.update(dt, camera)
    kertas.update(dt)
    const hop = reduced ? 1 : 1 + Math.sin(t * 3) * 0.05
    markers.forEach((m) => {
      m.ring.scale.setScalar(near === m.id ? hop * 1.08 : 1)
      m.ring.material.opacity = near === m.id ? 0.95 : 0.6
      if (m.label) m.label.visible = near !== m.id // tombol "Buka …" sudah menyebut namanya
    })

    if (player) {
      next = markers.find((m) => !m.done)
      arrow.visible = !!next && near !== next.id && !shot && !antre
      if (next) {
        arrow.position.set(player.position.x, 0.12, player.position.z)
        arrow.rotation.y = Math.atan2(next.x - player.position.x, next.z - player.position.z)
      }
      player.userData.walk(phase, amount, t)
      if (dance > 0.02) {
        // Menghadap kamera selama menari.
        if (dancing > 0) {
          const beda = player.rotation.y - arah - Math.PI
          player.rotation.y -= Math.atan2(Math.sin(beda), Math.cos(beda)) * Math.min(1, dt * 6)
        }
        sway(player, life.step() + maju, dance, adat)
      }
      if (teman) {
        teman.userData.walk(faseTeman, lajuTeman, t + 1.7)
        berucap(teman, life.mulutku())
        if (dance > 0.02) sway(teman, life.step() + maju - 0.25, dance, adat, -1)
      }
      life.equip(player, food.holding() || life.bawaan() ? 0 : dance)
      life.handshake(player)
      life.hold(dt, t, dariMata())
      food.update(dt, velocity.length() > 0.15)
      if (antre) foodTeman.hide()
      else {
        // Partner menyantap hidangannya sendiri, suap demi suap, selagi berdiri.
        if (foodTeman.holding() && lajuTeman < 0.2 && dance < 0.02 && !shot && (lapar -= dt) < 0) {
          foodTeman.eat()
          lapar = 4.2
        }
        foodTeman.update(dt, true)
      }
      // Pemain mengecil lalu menghilang supaya tidak menutupi benda yang didekati.
      player.scale.setScalar(Math.max(0.001, 1 - zoom * 1.6))
      player.visible = zoom < 0.6
      // Bila kamera ada di matanya, kepalanya tidak digambar; tangan dan badannya tetap terlihat.
      const { x, y, z } = player.position
      const didalam = Math.hypot(camera.position.x - x, camera.position.y - y - 1.6, camera.position.z - z) < 1.3
      player.userData.head.scale.setScalar(didalam ? 0.0001 : 1)
      if (kamera.id === 'ikut' && !shot && !antre) {
        // Kameranya tidak bergeser, jadi yang menghalangi di antaranya yang disembunyikan.
        life.minggir(camera.position, 2.4, player.position)
        const [sx, sz] = [-Math.sin(arah), -Math.cos(arah)]
        for (const m of markers) m.group.visible = m.id === 'penutup' || mundur(player.position, sx, sz, 7, papanTinggi[m.id]) === 7
      }
      // Tamu yang terdesak sampai menempel di mata pemain tidak digambar, supaya kepalanya tidak ditembus.
      if (dariMata() && !shot && !antre) life.minggir(camera.position, 1.15, camera.position)
      lirik = Math.max(-1, lirik - dt)
      if (teman) {
        teman.scale.copy(player.scale)
        teman.visible = player.visible
      }
    } else {
      // Ruang rias: yang dipilih menghadap ke sana kemari, atau berjalan di tempat untuk memperlihatkan caranya.
      const jalan = rias?.bagian === 'badan'
      const wajah = WAJAH.includes(rias?.bagian)
      if (jalan) phase += dt * 11
      for (const p of [aku, teman]) {
        if (!p) continue
        const dipilih = p === (rias?.siapa ? teman : aku)
        p.position.set(teman ? (p === aku ? -SISI : SISI) / 2 : 0, 0, RIAS)
        p.rotation.y = dipilih && jalan ? 0.75 : reduced ? 0 : Math.sin(t * 0.7) * (dipilih ? (wajah ? 0.4 : 0.5) : 0.15)
        p.scale.setScalar(1)
        p.visible = true
        Object.assign(p.userData, { lean: 0, squash: 0, greet: 0 })
        p.userData.blob.position.y = 0.05
        p.userData.walk(dipilih && jalan ? phase : 0, dipilih && jalan ? 1 : 0, p === aku ? t : t + 1.7)
      }
    }

    // Hidangan yang ditunjuk terangkat dan berputar.
    boards.meja[adat].userData.dishes.forEach((d, i) => {
      const up = shot?.id === 'prasmanan' && i === picked ? 1 : 0
      d.scale.setScalar(d.scale.x + (1.25 + up * 0.11 - d.scale.x) * Math.min(1, dt * 9))
      if (!reduced) d.rotation.y += up * dt * 1.2
    })
    markers.forEach((m, i) => {
      // Disembunyikan bila menghalangi: di layar pilih, di antara kamera dan karakter, atau sudah didatangi.
      const front = player ? m.z > player.position.z + 1.5 : m.z > RIAS
      m.ring.visible = (!!player || !front) && !shot
      if (shot && m.label) m.label.visible = false
    })
    shower?.(t, camera.position)
    animate(t)
    // Yang sedang bersalaman: pemain, partnernya, atau keduanya dengan mempelai yang berbeda.
    const jabatan = antre ? [[player, antre], [teman, antre.teman]].filter(([, q]) => q?.rute[q.n]?.salaman !== undefined).map(([orang, q]) => ({ orang, siapa: q.rute[q.n].salaman, t: q.t })) : []
    actors.forEach((a, i) => {
      a.userData.walk(0, 0, reduced ? 0 : t + i * 1.3)
      // Mempelai yang disalami berpaling ke pemain, lalu kembali menghadap tamu.
      const s = i % 2 ? 1 : -1
      const kena = jabatan.find((j) => i === j.siapa + (adat === 'jawa' ? 2 : 0))
      a.rotation.y += ((kena ? (s * Math.PI) / 2 : -s * 0.14) - a.rotation.y) * Math.min(1, dt * 7)
      // Menatap yang disalaminya, atau pemain dan tamu yang mendekati pelaminan.
      const dekatku = player && !shot && Math.hypot(player.position.x - a.position.x, player.position.z - panggung - a.position.z) < 8.5 ? player.position : null
      menoleh(a, tatapan(kena?.orang.position ?? dekatku ?? (shot ? null : life.terdekat(a.position.x, panggung + a.position.z, 6))), dt, 9, 0.9)
      if (kena) berjabat(a, 1.75, kena.t)
      berucap(a, life.mulutMempelai(a.position.x))
    })
    for (const j of jabatan) berjabat(j.orang, 1.75, j.t)

    if (balik) {
      // Papan maju, berputar, dan tulisannya berganti tepat saat tampak dari samping.
      balik.t = Math.min(1, balik.t + dt / 0.55)
      const { t: k, arah, papan: b, z } = balik
      if (k >= 0.5 && balik.isi) balik.isi = void b.userData.write(balik.isi)
      b.rotation.y = -arah * Math.PI * (k < 0.5 ? k : k - 1)
      b.position.z = z + Math.sin(k * Math.PI) * 1.7
      if (k === 1) {
        b.rotation.y = 0
        b.position.z = z
        balik = null
      }
    }
    if (layang.g.visible && layang.detik !== (layang.detik = Math.floor(Date.now() / 1000))) layang.tulis()
    goal()
    // Di belakang karakter, yang ada di antara lensa dan karakter (umbul-umbul, daun) tidak ikut digambar.
    // Dari mata sendiri batasnya rapat, supaya lengannya tidak terpotong.
    const lepas = player && !shot && !antre && zoom < 0.02
    const mundurnya = lepas && kamera.id === 'ikut' ? Math.hypot(camera.position.x - player.position.x, camera.position.z - player.position.z) : 0
    const batas = mundurnya ? Math.min(4.4, Math.max(0.5, mundurnya - 2.2)) : lepas && dariMata() ? 0.12 : 0.5
    if (Math.abs(lensa() - camera.fov) > 0.01 || Math.abs(camera.near - batas) > 0.01) {
      camera.near = batas
      camera.fov = reduced ? lensa() : camera.fov + (lensa() - camera.fov) * (1 - Math.exp(-dt * 8))
      camera.updateProjectionMatrix()
    }
    zoom = reduced ? (shot ? 1 : 0) : zoom + ((shot ? 1 : 0) - zoom) * (1 - Math.exp(-dt * 4.5))
    // Kamera yang berputar terkunci pada pemain: ia dibawa persis sejauh pemain bergeser dan berbelok.
    const kunci = kamera.putar && player && !shot && !antre ? { x: player.position.x, y: kamera.id === 'mata' ? player.position.y : 0, z: player.position.z, arah } : null
    if (kunci && jejak) {
      for (const v of [camera.position, look]) {
        v.x -= jejak.x
        v.z -= jejak.z
        v.applyAxisAngle(camera.up, arah - jejak.arah)
        v.x += kunci.x
        v.y += kunci.y - (jejak.y ?? 0) // melompat pun matanya tetap di kepala
        v.z += kunci.z
      }
    }
    jejak = kunci
    if (reduced) {
      camera.position.copy(wantPos)
      look.copy(want)
    } else {
      const time = shot && pegang ? 0.12 : shot || zoom > 0.02 ? 0.5 : dariMata() ? (lirik > -0.6 ? 0.25 : 0.08) : 0.3
      chase(camera.position, posSpeed, wantPos, time, dt)
      chase(look, lookSpeed, want, time, dt)
    }
    camera.lookAt(look)
    // Gambar digeser ke atas baris tombol, tanpa mengubah sudut pandang. Bergeser halus saat papan ketik muncul.
    raised = zoom > 0.3 && !reduced ? raised + (panel - raised) * (1 - Math.exp(-dt * 9)) : panel
    if (zoom > 0.002) {
      const h = canvas.clientHeight
      camera.setViewOffset(canvas.clientWidth, h, 0, (raised / 2) * zoom, canvas.clientWidth, h)
    } else if (!player) {
      const { atas, bawah, kanan = 0 } = rias ?? { atas: 90, bawah: 300 }
      camera.setViewOffset(canvas.clientWidth, canvas.clientHeight, kanan / 2, (bawah - atas) / 2, canvas.clientWidth, canvas.clientHeight)
    } else if (camera.view?.enabled) camera.clearViewOffset()
    melayang(dt)
    tandai()
    bayanganBulat()
    renderer.render(scene, camera)
  }
  // Bahan disiapkan kartu grafis di belakang layar, jadi tombol tetap menanggapi.
  const ready = renderer.compileAsync(scene, camera).then(() => renderer.setAnimationLoop(draw))

  const ray = new THREE.Raycaster()
  const face = new THREE.Plane(new THREE.Vector3(0, 0, 1), -wall.z)
  const aim = (clientX, clientY) => {
    const r = canvas.getBoundingClientRect()
    ray.setFromCamera(new THREE.Vector2(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1), camera)
  }
  // Foto galeri di titik layar ini, mulai dari 1. Nol bila tidak ada.
  const photoAt = (clientX, clientY) => {
    aim(clientX, clientY)
    const hit = ray.ray.intersectPlane(face, new THREE.Vector3())
    return hit ? FRAMES.findIndex(([x, y, w, h]) => Math.abs(hit.x - wall.x - x) < w / 2 + 0.12 && Math.abs(hit.y - y) < h / 2 + 0.12) + 1 : 0
  }

  // Titik kena sinar pada satu bagian tempat, atau null.
  const kena = (m, [x, y, z, w, h]) => {
    const p = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 0, 1), -m.group.position.z - z), new THREE.Vector3())
    return p && p.y > 0 && Math.abs(p.x - m.x - x) < w / 2 && Math.abs(p.y - y) < h / 2 ? p : null
  }
  // Papan terdepan di bawah jari: { m, jauh }. Tak terhingga bila tidak ada.
  const papanDi = () =>
    markers
      .map((m) => ({ m, jauh: Math.min(...SHOTS[m.id].map((s) => kena(m, s)?.distanceTo(ray.ray.origin) ?? Infinity)) }))
      .reduce((a, b) => (b.jauh < a.jauh ? b : a))

  // Bagian tempat ini di titik layar, yang sedang dibuka didahulukan. -1 bila di luar papan.
  const partAt = (clientX, clientY, now) => {
    aim(clientX, clientY)
    const m = markers.find((m) => m.id === (shot.id === 'foto' ? 'penutup' : shot.id))
    return kena(m, SHOTS[shot.id][now]) ? now : SHOTS[shot.id].findIndex((s) => kena(m, s))
  }
  // Mengganti tulisan papan. Dengan arah, papannya dibalik dulu.
  const tulis = (b, blocks, arah) => {
    if (balik?.papan === b) {
      if (balik.isi) return (balik.isi = blocks)
    } else if (arah && !reduced && !balik) return (balik = { papan: b, isi: blocks, arah, t: 0, z: b.position.z })
    b.userData.write(blocks)
  }

  // Hidangan di titik layar ini. -1 bila tidak ada.
  const dishAt = (clientX, clientY) => {
    aim(clientX, clientY)
    const near = boards.meja[adat].userData.dishes.map((d) => ray.ray.distanceToPoint(d.getWorldPosition(new THREE.Vector3()).add({ x: 0, y: 0.15, z: 0 })))
    const best = near.indexOf(Math.min(...near))
    return near[best] < 0.55 ? best : -1
  }

  return {
    ready,
    input,
    keys,
    // Menggerakkan pandangan saja, sejauh geseran jari dalam piksel. Badan dan tempatnya tidak berubah.
    // Kamera di belakang karakter tidak bisa menoleh sendiri, jadi badannya ikut berbelok.
    toleh(dx, dy, peka = 0.005) {
      if (kamera.id === 'ikut') {
        arah -= dx * peka
        if (player) player.rotation.y -= dx * peka
        return
      }
      lihat.x -= dx * peka
      lihat.y = Math.max(-1, Math.min(0.9, lihat.y - dy * peka))
    },
    setKamera(id) {
      kamera = KAMERA.find((k) => k.id === id)
      if (kamera.putar) sisiSelatan ??= selatan(scene)
      if (sisiSelatan) sisiSelatan.visible = !!kamera.putar
      if (player) searah()
      if (player && !shot && !antre) {
        life.clear(null)
        markers.forEach((m) => (m.group.visible = true))
      }
      dirty = true
    },
    setAdat(id) {
      adat = id
      tampilkan(id)
      life.setAdat(id)
      kertas.setAdat(id)
      renderer.shadowMap.needsUpdate = dirty = true
    },
    leap() {
      if (!player || paused || player.position.y) return
      rise = 8.4
      spring = 2.6
      sound(2)
    },
    // Ada tamu di dekat pemain: bersalaman. Kalau tidak: memberi salam, dan semua tamu menjawab dari yang terdekat.
    greet() {
      if (!player || paused || salam > 0) return
      if (life.shake(player.position)) {
        dancing = 0
        velocity.set(0, 0)
        return
      }
      salam = 2.6
      dancing = 0
      life.greet(player.position)
      sound(0)
    },
    // Ayam di tangan pemain.
    ayam: {
      take: () => life.ayam.take(),
      raise: life.ayam.raise,
      release: life.ayam.release,
      toss() {
        luruskan() // dilempar ke arah yang dilihat
        player.rotation.y = kamera.id === 'mata' ? arah : player.rotation.y
        life.ayam.toss()
        life.comment(player.position, 'Wah, ayamnya terbang!')
      },
    },
    bola: {
      take: life.bola.take,
      timang: life.bola.timang,
      kick: life.bola.kick,
      pass: () => life.oper(player.position),
      put: life.bola.put,
    },
    payung: {
      take() {
        life.payung.take()
        life.comment(player.position, 'Payungnya cantik!')
      },
      spin: () => life.payung.spin(),
      fold: life.payung.fold,
      plant: life.payung.plant,
    },
    lepas: life.lepas,
    // Menari sampai pemain berjalan lagi; tamu di sekitar ikut. Dipanggil lagi: ganti gerak. Mengembalikan nama geraknya.
    dance() {
      if (!player || paused) return
      maju = dancing > 0 ? maju + PANJANG : -Math.floor(life.step() / PANJANG) * PANJANG
      dancing = 30
      if (!reduced) kertas.sembur(player.position, 2.2, 14)
      sound(5)
      return gerak(adat, life.step() + maju)
    },
    strike(i) {
      life.strike(i)
    },
    // Mendekatkan kamera ke bagian ke-i sebuah tempat; tanpa id, kamera kembali ke pemain.
    focus(id, i = 0, panelHeight = 0) {
      paused = !!id
      panel = id ? panelHeight : panel
      if (!id) {
        shot = null
        frame.visible = boards.penutup.visible = false
        life.clear(null)
        markers.forEach((o) => (o.group.visible = true))
        return
      }
      const m = markers.find((m) => m.id === (id === 'foto' ? 'penutup' : id))
      const [x, y, z, w, h, up = 0.25] = SHOTS[id][i]
      const wide = id === 'galeri' && !i
      // Dari satu foto kembali ke dinding: mulai di sekitar foto itu.
      if (shot?.id !== id || shot.part !== i) {
        geser.x = wide && shot?.photo ? shot.x - m.x - x : 0
        geser.y = 0
        dekat = 1
      }
      const dulu = shot?.id === id ? shot.part : i
      shot = { id, part: i, up, x: m.x + x, y, z: PLACES.find((p) => p.id === m.id).z + z, w, h, far: wide ? 11 : undefined, photo: id === 'galeri' && i }
      life.clear({ x: shot.x, z: shot.z, w: w + 0.8, far: 13 })
      // Tempat lain yang berdiri di antara kamera dan tujuan ikut disembunyikan.
      for (const o of markers) o.group.visible = o === m || Math.abs(o.group.position.x - shot.x) > Math.max(5, w / 2 + 2) || o.group.position.z < shot.z + 1 || o.group.position.z > shot.z + 12
      const shown = boards.photos.find((f) => f.id === id && f.part === i)
      if (shown && !shown.sharp) {
        shown.sharp = true
        shown.load(kecil(shown.src), 210).then(() => shown.load(shown.src, 420))
      }
      if (id === 'acara' && acara !== i) tulis(boards.acara, naskah(id, (acara = i), guest), Math.sign(i - dulu))
      if (id === 'penutup' && !boards.penutup.visible) framed = 0
      boards.penutup.visible = id === 'penutup'
      dancing = 0
      keys.clear()
      input.x = input.y = 0
    },
    // Menyalami mempelai pria, lalu mempelai wanita, lalu onAntre('foto'). Dengan false: langsung ke foto.
    salami(on = true) {
      if (!on) return antre && selesai()
      if (!player || paused || antre) return
      markers.forEach((m) => (m.group.visible = true))
      antre = { rute: teman ? ANTREAN_BERDUA : ANTREAN, n: 0, t: 0, teman: teman && { rute: ANTREAN_PARTNER, n: 0, t: 0 } }
      dancing = dance = rise = 0
      velocity.set(0, 0)
      player.userData.lean = 0
      life.clear({ x: 0, z: -14, w: 6, far: 11, kata: true })
    },
    // Foto bersama mempelai dengan pose dari pose.js, dibingkai seperti cetakan. Mengembalikan gambar JPEG.
    photograph(caption, id) {
      const pose = POSE.find((p) => p.id === id)
      const tampak = markers.map((m) => m.group.visible)
      const hidden = [layang.g, sasaran, arrow, life.talks, life.kata, ...life.kebun, ...markers.flatMap((m) => [m.label, m.ring])].filter((o) => o?.visible)
      const at = player.position.clone()
      const turn = player.rotation.y
      const from = camera.position.clone()
      hidden.forEach((o) => (o.visible = false))
      frame.visible = false
      framed = 0
      markers.forEach((m) => (m.group.visible = m.id === 'penutup' || m.id === 'galeri'))
      life.clear({ x: 0, z: -15, w: 6, far: 16 })
      // Sendiri di kiri mempelai, berdua mengapit mereka, atau berdua rapat di kiri.
      const letak = !teman ? [[-2.5, 0.2]] : pose.berdua ? [[-3.2, 0.16], [-1.8, 0.06]] : [[-2.4, 0.2], [2.4, -0.2]]
      const kembali = teman && { at: teman.position.clone(), turn: teman.rotation.y }
      food.hide()
      foodTeman.hide()
      // Yang bertanduk (tikuluak) berdiri di sisi luar, supaya tanduknya tidak menutupi wajah mempelai.
      const orang = pose.berdua && pilihan[1].kunci.includes('tikuluak') ? [teman, player] : [player, teman]
      const lepas = letak.map(([x, putar], i) => {
        const p = orang[i]
        p.position.set(x, 0, -12.5)
        p.rotation.y = putar
        p.scale.setScalar(1)
        p.visible = true
        p.userData.blob.position.y = 0.05
        return berpose(p, pose, i ? -1 : 1)
      })
      // Mempelai selalu siap: badan dan wajahnya ke kamera, walau baru saja berpaling untuk bersalaman.
      for (const i of [0, 1]) {
        const a = actors[i + (adat === 'jawa' ? 2 : 0)]
        a.rotation.y = i ? -0.14 : 0.14
        a.userData.tatap = 0
        lepas.push(berpose(a, pose.mempelai ? pose : { salam: a.userData.greet > 0.5 }, i ? -1 : 1))
      }
      camera.clearViewOffset()
      renderer.setPixelRatio(1)
      renderer.setSize(1000, 1100, false)
      camera.aspect = 1000 / 1100
      const tengah = !teman ? -0.85 : pose.berdua ? -0.7 : 0
      camera.fov = teman ? 50 : 40
      camera.position.set(tengah, 2.7, -4.6)
      camera.lookAt(tengah, teman ? 2.15 : 1.95, -13.6)
      camera.updateProjectionMatrix()
      // Mulutnya tidak diam: tiga lembar dengan mulut berbeda, dan lembar pertama yang disimpan.
      const semua = [player, teman, ...[0, 1].map((i) => actors[i + (adat === 'jawa' ? 2 : 0)])].filter(Boolean)
      const cetak = (n) => {
        semua.forEach((p, i) => berucap(p, n ? [0.15, 0.55, 1][(n + i) % 3] : p.userData.pendiam ? 0 : 0.7))
        renderer.render(scene, camera)
        const paper = document.createElement('canvas')
        paper.width = 1080
        paper.height = 1350
        const g = paper.getContext('2d')
        g.fillStyle = '#fff3d9'
        g.fillRect(0, 0, 1080, 1350)
        g.drawImage(canvas, 40, 40)
        g.strokeStyle = '#d9a93f'
        g.lineWidth = 6
        g.strokeRect(40, 40, 1000, 1100)
        g.textAlign = 'center'
        g.fillStyle = '#8c1f1f'
        g.font = '700 78px "Cormorant Variable", Georgia, serif'
        g.fillText(`${couple.bride} & ${couple.groom}`, 540, 1228, 960)
        g.fillStyle = '#43120f'
        g.font = '500 36px "Jost Variable", system-ui, sans-serif'
        g.fillText(caption, 540, 1294, 960)
        return paper
      }
      const lembar = (reduced ? [0] : [0, 1, 2]).map(cetak)
      // Kembalikan semuanya seperti semula.
      lepas.forEach((f) => f())
      hidden.forEach((o) => (o.visible = true))
      markers.forEach((m, i) => (m.group.visible = tampak[i]))
      player.position.copy(at)
      player.rotation.y = turn
      if (teman) {
        teman.position.copy(kembali.at)
        teman.rotation.y = kembali.turn
      }
      camera.position.copy(from)
      renderer.setPixelRatio(ratio)
      resize()
      life.clear(shot && { x: shot.x, z: shot.z, w: shot.w + 0.8, far: 12 })
      frame.userData.show(...lembar)
      frame.visible = true
      return lembar[0].toDataURL('image/jpeg', 0.9)
    },
    fireworks() {
      if (!reduced) rockets = 14
    },
    // Rupa pemain, dan rupa partnernya bila ada (rupa.js). Yang tidak berubah tidak dibuat ulang.
    dandani,
    // Masuk ruang rias, atau mengubah apa yang disorot. Tanpa isi: kembali ke tempat semula.
    rias(now) {
      rias = now
      if (now && player) {
        semula = { at: player.position.clone(), turn: player.rotation.y }
        player = null
        rise = dancing = dance = salam = 0
        velocity.set(0, 0)
        life.clear({ x: 0, z: RIAS, w: 3, far: 11 })
      } else if (!now && semula) {
        player = aku
        player.position.copy(semula.at).setY(0)
        player.rotation.y = semula.turn
        searah()
        semula = null
        if (teman) dampingi(teman)
        life.clear(null)
      }
    },
    start() {
      player = aku
      player.position.set(0, 0, 18.6) // tepat di gerbang: tombol Buka pertama langsung muncul
      player.rotation.y = Math.PI
      searah()
      if (teman) dampingi(teman)
    },
    // Ketuk orang, ayam, atau benda untuk menyapanya, dan papan untuk membukanya. Yang dalam jangkauan langsung disalami atau diambil.
    tap(clientX, clientY) {
      if (!player || paused || antre) return
      // Sambil menimang, ketukan di mana saja menyambut bolanya.
      if (life.bola.count()) return life.bola.timang()
      aim(clientX, clientY)
      const { m, jauh } = papanDi()
      const hit = life.poke(ray.ray, m.id === 'penutup' ? Infinity : jauh) // papan pelaminan belum tampak, jadi tidak menutupi mempelai
      const at = player.position
      if (hit) {
        const p = hit.p.position
        if (hit.reach && capai(p) < hit.reach + 0.5 && !food.holding() && !life.bawaan()) hit.then()
        return
      }
      if (ray.intersectObject(layang.layar, false)[0]?.distance < jauh) return onJam()
      const hung = Math.hypot(at.x - wall.x, at.z - wall.z) < 13 && photoAt(clientX, clientY)
      if (hung) onPhoto(hung)
      else if (jauh < Infinity) near === m.id ? onBuka(m.id) : onJauh(m.name)
    },
    photoAt,
    dishAt,
    point: (i) => (picked = i),
    hold: food.hold,
    holdTeman(id) {
      lapar = 1.5
      foodTeman.hold(id)
    },
    pick: food.pick,
    put: food.put,
    eat() {
      food.eat()
      lirik = 2.8
      if (Math.random() < 0.4) life.comment(player.position, 'Selamat makan!')
    },
    toss() {
      food.toss()
      life.comment(player.position, 'Sayang, jangan dibuang.')
    },
    fromMusic: () => (player ? Math.hypot(player.position.x - (RACKS[0][0] + RACKS[1][0]) / 2, player.position.z - RACKS[0][1]) : 99),
    // Mengganti tulisan papan di depan pelaminan.
    write: (blocks, arah) => tulis(boards.penutup, blocks, arah),
    // Yang tidak perlu ditunggu tamu: huruf undangan, lalu foto kecil satu per satu.
    async furnish() {
      for (const list of [HURUF.filter((f) => !f.includes('Amiri')), HURUF.filter((f) => f.includes('Amiri'))]) {
        await Promise.allSettled(list.map((f) => document.fonts.load(f, f.includes('Amiri') ? couple.salamArab : 'Aa')))
        await rewrite(list[0].includes('Amiri'))
      }
      for (const f of boards.photos) if (!f.sharp) await f.load(kecil(f.src), 210)
    },
    partAt,
    // Selama papan dipegang, pandangan mengikuti jari. Saat dilepas, mengembalikan perbesarannya.
    grab(on) {
      const now = dekat
      pegang = on
      return now
    },
    pan(dx, dy) {
      const unit = (2 * Math.tan((camera.fov * Math.PI) / 360) * (camera.position.z - shot.z)) / canvas.clientHeight
      geser.x -= dx * unit
      geser.y += dy * unit
    },
    // Memperbesar (f < 1) atau mengecilkan, dengan titik di bawah jari tetap di tempatnya.
    closer(f, clientX, clientY) {
      const was = dekat
      dekat = Math.max(0.35, Math.min(pegang ? 1.4 : 1, dekat * f))
      f = dekat / was
      aim(clientX, clientY)
      const p = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 0, 1), -shot.z), new THREE.Vector3())
      if (!p) return
      geser.x += (p.x - shot.x - geser.x) * (1 - f)
      geser.y += (p.y - shot.y - geser.y) * (1 - f)
    },
    jump(id) {
      const m = markers.find((m) => m.id === id)
      if (!m || !player) return
      rise = 0
      player.position.set(m.x, 0, m.z + 0.3)
      player.rotation.y = Math.PI
      searah()
    },
    visit(id) {
      const m = markers.find((m) => m.id === id)
      if (!m) return
      if (!m.done) this.cheer()
      m.done = true
      m.glow.color.set(0x2f8f5b)
    },
    cheer(at = player.position) {
      if (!reduced) kertas.sembur(at)
    },
    // Kedua mempelai menyambut ucapan yang baru dikirim.
    thank() {
      this.cheer(new THREE.Vector3(0, 0, -12.4))
      sound(7)
    },
    pause(v) {
      paused = asleep = v
      if (v) {
        keys.clear()
        input.x = input.y = 0
      }
    },
    dispose() {
      renderer.setAnimationLoop(null)
      ro.disconnect()
      renderer.dispose()
    },
  }
}
