// Pelataran pesta di depan rumah gadang, di tepi pantai Pasia Tiku. Semua benda dibangun dari kode.
import * as THREE from 'three'
import { gonjongRow, KAYON } from '../lib/ornaments.js'
import { couple, gallery } from '../lib/config.js'
import { makePerson, COUPLES, songket, sway } from './people.js'
import { mat, mesh, ball, box, cyl, cone, outlined, canvasTexture, textTexture, rewrite, merge } from './toon.js'
import { rumahGadang, rangkiang, atap } from './gadang.js'
import { naskah, HURUF } from './naskah.js'
import { papan } from './papan.js'
import { PLACES, FRAMES, SHOTS, SPOTS, RACKS, CHARACTERS, GATES, PLANG } from './tata.js'
import { step } from './move.js'
import { meja, tempatSampah, jamuan, TEMPAT_SAMPAH } from './prasmanan.js'
import { createLife } from './life.js'
import { scenery, HORIZON } from './scenery.js'

const GOLD = 0xf2bb45
const RED = 0xb3262b
const WOOD = 0x8a4a2b
const IVORY = 0xfff3d9
const SPEED = 8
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
  g.userData.show = (paper) => put(canvasTexture(paper.width, paper.height, (c) => c.drawImage(paper, 0, 0)))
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
    actors.push(person)
  })
  for (const x of [-3.9, 3.9]) {
    const side = jawa ? gunungan(3.8) : tabir(3.6)
    side.position.set(x, 0, -1.3)
    g.add(side)
    // Pot tanaman berbunga di kaki tabir.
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
  const either = (minang, jawa) => {
    g.add(minang, jawa)
    variants.push({ minang, jawa })
  }
  const block = (x, z, r) => solid.push({ x, z, r })

  if (id === 'gerbang') {
    either(merge(gate()), merge(gapuraJawa()))
    hang(0, PLANG, 2, 0, 2.5, 2.7)
    for (const x of [-0.9, 0, 0.9]) {
      if (x) g.add(outlined(cyl(0.09, 0.11, 1.2, WOOD, PLANG + x, 0.5, -0.1)))
      block(PLANG + x, 0, 0.5)
    }
    for (const x of GATES) block(x, 0, 0.6)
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
    either(merge(tabir(4.6)), merge(gunungan(4.8)))
    g.add(outlined(cyl(1.7, 1.9, 0.3, WOOD, 0, 0.15, 0)))
    hang(0, 0, 2.55, 0.42, 3, 4)
    block(0, 0, 1.6)
  } else if (id === 'kisah') {
    // Tiga lampion makin tinggi, satu untuk tiap babak cerita.
    ;[0xe8566f, 0xf29a3f, 0xf2bb45].forEach((c, i) => {
      const x = (i - 1) * 2.05
      const h = 2.15 + i * 0.7
      const lantern = outlined(ball(0.6, c, x, h, 0), 0.05)
      lantern.scale.y = 1.15
      g.add(cyl(0.09, 0.11, h - 0.5, WOOD, x, (h - 0.5) / 2, 0), lantern)
      g.add(cyl(0.3, 0.3, 0.12, GOLD, x, h + 0.7, 0), cyl(0.3, 0.3, 0.12, GOLD, x, h - 0.7, 0))
      const label = sign(['2021', 'Bertemu lagi', '2024'][i], 1.05)
      label.position.set(x, h, 0.68)
      g.add(label)
      hang(i, x, h - 1.42, 0.2, 1.5, 1.3)
      block(x, 0, 0.7)
    })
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
    boards.meja = { minang: meja('minang'), jawa: meja('jawa') }
    either(boards.meja.minang, boards.meja.jawa)
    g.add(...tempatSampah())
    hang(0, 0, 2.72, -0.62, 2.9, 0.9)
    for (const x of [-1.5, -0.5, 0.5, 1.5]) block(x, -0.05, 0.75)
    block(...TEMPAT_SAMPAH, 0.35)
  } else if (id === 'penutup') {
    either(pelaminan('minang', actors), pelaminan('jawa', actors))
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

// Kelopak bunga berjatuhan di sekitar karakter.
function petals(scene) {
  const n = 70
  const inst = new THREE.InstancedMesh(
    new THREE.CircleGeometry(0.11, 6),
    new THREE.MeshBasicMaterial({ color: 0xffb3bd, side: THREE.DoubleSide }),
    n,
  )
  inst.frustumCulled = false
  scene.add(inst)
  const dummy = new THREE.Object3D()
  const seeds = Array.from({ length: n }, () => [Math.random() * 30 - 15, Math.random() * 9, Math.random() * 26 - 16, Math.random() * 6])
  return (t, around) => {
    seeds.forEach(([x, y, z, p], i) => {
      // Terbawa angin ke timur, lalu muncul lagi dari barat.
      dummy.position.set(around.x + ((x + t * 1.1 + 15) % 30) - 15 + Math.sin(t + p), 9 - ((y + t * 0.9) % 9), around.z + z)
      dummy.rotation.set(t + p, p, t * 0.7)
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
  }
  const update = (dt, camera) => {
    dummy.quaternion.copy(camera.quaternion)
    pool.forEach((q, i) => {
      q.life -= dt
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

export function createWorld(canvas, { reduced, guest, onNear, onSpot, onPhoto, onHold, onLaid, onMelati, sound }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
  // HP mulai dari ketajaman sedang; layar kecil tidak memperlihatkan bedanya.
  let ratio = Math.min(devicePixelRatio, matchMedia('(pointer: coarse)').matches ? 1.6 : 2)
  renderer.setPixelRatio(ratio)
  renderer.shadowMap.enabled = true
  // Bayangan hanya dari benda diam, jadi cukup dihitung sekali untuk tiap adat.
  renderer.shadowMap.autoUpdate = false
  const scene = new THREE.Scene()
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
    colliders.push(...decorate(p.id, g, variants, actors, boards, guest).map((c) => ({ x: p.x + c.x, z: p.z + c.z, r: c.r })))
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

  const shower = reduced ? null : petals(scene)
  const fx = particles(scene)
  const spot = mesh(
    new THREE.RingGeometry(0.32, 0.48, 32),
    new THREE.MeshBasicMaterial({ color: 0xfff3d9, transparent: true, opacity: 0.9, depthWrite: false }),
  )
  spot.rotation.x = -Math.PI / 2
  spot.visible = false
  scene.add(spot)
  const life = createLife(scene, { colliders, markers, fx, reduced, guest, variants, sound, onMelati })
  const buffet = PLACES.find((p) => p.id === 'prasmanan')
  const food = jamuan(scene, { fx, reduced, colliders, sound, onHold, onLaid, bin: new THREE.Vector3(buffet.x + TEMPAT_SAMPAH[0], 0.8, buffet.z + TEMPAT_SAMPAH[1]) })
  let adat = 'minang'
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
  let place = null // tempat berkegiatan khusus di dekat pemain
  let shot = null // yang sedang didekati kamera
  let slide = 0 // geseran dinding galeri
  const wall = PLACES.find((p) => p.id === 'galeri')
  let panel = 0 // tinggi baris tombol di bawah layar
  let zoom = 0
  let asleep = false // tertutup menu: tidak perlu digambar
  let dirty = false

  const lineup = CHARACTERS.map((c) => {
    const person = makePerson(c)
    person.position.set(0, 0, 12)
    person.visible = false
    scene.add(person)
    return person
  })

  let player = null
  let chosen = 0
  let paused = false
  let target = null // tujuan ketuk
  let near = null
  let phase = 0
  let amount = 0
  const input = { x: 0, y: 0 } // joystick
  const keys = new Set()
  const look = new THREE.Vector3()
  const want = new THREE.Vector3()
  const wantPos = new THREE.Vector3()
  const lookSpeed = new THREE.Vector3()
  const posSpeed = new THREE.Vector3()

  const resize = () => {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    dirty = true
    camera.aspect = w / h
    camera.fov = camera.aspect < 0.8 ? 58 : 45
    camera.updateProjectionMatrix()
  }
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)

  const goal = () => {
    if (shot) {
      // Papannya memenuhi bagian layar yang tidak tertutup tombol.
      const tan = Math.tan((camera.fov * Math.PI) / 360)
      const open = 1 - panel / canvas.clientHeight
      const dist = Math.min(shot.far ?? 9, Math.max(shot.h / (2 * tan * open * 0.84), shot.w / (2 * tan * camera.aspect * 0.9)))
      // Di layar sempit dinding galeri tidak muat, jadi bisa digeser ke samping.
      const room = Math.max(0, shot.w / 2 - dist * tan * camera.aspect)
      slide = shot.far ? Math.max(-room, Math.min(room, slide)) : 0
      want.set(shot.x + slide, shot.y, shot.z)
      wantPos.set(shot.x + slide, shot.y + shot.up, shot.z + dist)
    } else if (player) {
      const p = player.position
      const spotlight = markers.find((m) => m.id === near)
      const close = spotlight ? 0.86 : 1
      const leadX = velocity.x * 0.26
      const leadZ = velocity.y * 0.2
      // Kamera cukup rendah supaya langit, gunung, dan laut ikut terlihat.
      const lift = (camera.aspect < 0.8 ? 2.4 : 3) + (spotlight ? 0.4 : 0)
      want.set(p.x + leadX, lift, p.z - 4 + leadZ)
      wantPos.set(p.x + leadX * 0.5, 7.6 * close, p.z + 10.4 * close + leadZ * 0.5)
    } else {
      // Karakter besar di tengah, di atas kartu pilihan.
      want.set(0, 0.6, 12)
      wantPos.set(0, 2.7, 18.2)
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

  let last = performance.now()
  let span = 16
  let t = 0
  const draw = (now) => {
    const raw = now - last
    last = now
    if (asleep && !dirty) return
    dirty = false
    if (!asleep) lighten(raw)
    // Selisih waktu diratakan supaya satu bingkai yang terlambat tidak terasa sebagai sentakan.
    span += (Math.min(raw, 50) - span) * 0.3
    const dt = span / 1000
    t += dt
    let next = null

    if (player && !paused) {
      let dx = input.x + (keys.has('right') ? 1 : 0) - (keys.has('left') ? 1 : 0)
      let dz = input.y + (keys.has('down') ? 1 : 0) - (keys.has('up') ? 1 : 0)
      if (dx || dz) target = null
      else if (target) {
        dx = target.x - player.position.x
        dz = target.z - player.position.z
        if (Math.hypot(dx, dz) < 0.4) {
          target = null
          dx = dz = 0
        }
      }
      const len = Math.hypot(dx, dz)
      // Ketuk: laju penuh yang melambat saat tiba. Joystick: setengah dorong berarti setengah laju.
      let aimX = 0
      let aimZ = 0
      if (len > 0.05) {
        const rate = target ? (SPEED * Math.min(1, len / 1.6 + 0.25)) / len : SPEED / Math.max(1, len)
        aimX = dx * rate
        aimZ = dz * rate
      }
      // Laju mengejar sasaran sedikit demi sedikit, jadi mulai dan berhentinya luwes.
      const ease = 1 - Math.exp(-dt * (len > 0.05 ? 8.5 : 11))
      velocity.x += (aimX - velocity.x) * ease
      velocity.y += (aimZ - velocity.y) * ease
      const speed = velocity.length()
      if (speed > 0.15) {
        const to = step(player.position, velocity.x * dt, velocity.y * dt, colliders)
        const moved = Math.hypot(to.x - player.position.x, to.z - player.position.z)
        if (target && speed > 2 && moved < speed * dt * 0.15) target = null // terhalang
        player.position.x = to.x
        player.position.z = to.z
        const face = Math.atan2(velocity.x, velocity.y)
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
        const d = Math.hypot(player.position.x - m.x, player.position.z - m.z)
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

    if (player && (rise || player.position.y)) {
      rise -= 24 * dt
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
      player.userData.squash = reduced ? 0 : squash
      player.userData.blob.position.y = 0.05 - player.position.y
      player.userData.blob.scale.setScalar(1 / (1 + player.position.y * 0.4))
      dancing -= dt
      dance += ((dancing > 0 ? 1 : 0) - dance) * Math.min(1, dt * 6)
      if (dancing > 0 && !reduced && Math.random() < dt * 9) {
        const spot = player.position.clone().setY(3)
        spot.x += (Math.random() - 0.5) * 5
        fx.emit(spot, [0xf6c453, 0xe8566f, 0xfff3d9][(Math.random() * 3) | 0], { up: 3, spread: 2, life: 1.3, gravity: 5, grow: 0, size: 0.8 })
      }
      salam -= dt
      player.userData.greet += ((salam > 0 ? 1 : 0) - player.userData.greet) * Math.min(1, dt * 9)
    }
    // Bingkai foto dan plang pelaminan membesar saat muncul.
    const pop = frame.visible ? frame : boards.penutup
    if (pop.visible) {
      framed = reduced ? 1 : framed + (1 - framed) * (1 - Math.exp(-dt * 7))
      pop.scale.setScalar(Math.max(0.001, framed))
      pop.rotation.z = (1 - framed) * -0.5
    }
    life.update(dt, t, player, { dancing: dancing > 0, pace: velocity.length() })
    if (rockets && (fuse -= dt) < 0) {
      rockets--
      fuse = 0.42
      const from = player.position
      const sky = new THREE.Vector3(from.x + (Math.random() - 0.5) * 13, 7.5 + Math.random() * 3, from.z - 11 - Math.random() * 5)
      const tint = [0xffe08a, 0xff7d94, 0x9ff0c0, 0xffffff][rockets % 4]
      for (let i = 0; i < 40; i++) fx.emit(sky, i % 4 ? tint : 0xffffff, { burst: 5, life: 1.2, gravity: 2.6, grow: 0, size: 1.2 })
      sound(rockets % 10)
    }

    spot.visible = !!target
    if (target) {
      spot.position.set(target.x, 0.09, target.z)
      spot.scale.setScalar(reduced ? 1 : 1 + Math.sin(t * 7) * 0.12)
    }
    fx.update(dt, camera)
    const hop = reduced ? 1 : 1 + Math.sin(t * 3) * 0.05
    markers.forEach((m) => {
      m.ring.scale.setScalar(near === m.id ? hop * 1.08 : 1)
      m.ring.material.opacity = near === m.id ? 0.95 : 0.6
      if (m.label) m.label.visible = near !== m.id // tombol "Buka …" sudah menyebut namanya
    })

    if (player) {
      next = markers.find((m) => !m.done)
      arrow.visible = !!next && near !== next.id && !shot
      if (next) {
        arrow.position.set(player.position.x, 0.12, player.position.z)
        arrow.rotation.y = Math.atan2(next.x - player.position.x, next.z - player.position.z)
      }
      if (dance > 0.02) player.rotation.y += Math.sin(life.step() * 0.5) * dt * 1.6 * dance
      player.userData.walk(dance > 0.02 ? life.step() : phase, Math.max(amount, dance * 0.35), t)
      if (dance > 0.02) sway(player, life.step(), dance)
      food.update(dt, velocity.length() > 0.15)
      // Pemain mengecil lalu menghilang supaya tidak menutupi benda yang didekati.
      player.scale.setScalar(Math.max(0.001, 1 - zoom * 1.6))
      player.visible = zoom < 0.6
    } else {
      const person = lineup[chosen]
      person.rotation.y = reduced ? 0 : Math.sin(t * 0.7) * 0.5
      person.userData.walk(0, 0, t)
    }

    // Hidangan yang ditunjuk terangkat dan berputar.
    boards.meja[adat].userData.dishes.forEach((d, i) => {
      const up = shot?.id === 'prasmanan' && i === picked ? 1 : 0
      d.scale.setScalar(d.scale.x + (1.25 + up * 0.11 - d.scale.x) * Math.min(1, dt * 9))
      if (!reduced) d.rotation.y += up * dt * 1.2
    })
    markers.forEach((m, i) => {
      // Disembunyikan bila menghalangi: di layar pilih, di antara kamera dan karakter, atau sudah didatangi.
      const front = player ? m.z > player.position.z + 1.5 : m.z > 12
      m.ring.visible = (!!player || !front) && !shot
      if (shot && m.label) m.label.visible = false
    })
    const around = player?.position ?? lineup[chosen].position
    shower?.(t, around)
    animate(t)
    actors.forEach((a, i) => a.userData.walk(0, 0, reduced ? 0 : t + i * 1.3))

    goal()
    zoom = reduced ? (shot ? 1 : 0) : zoom + ((shot ? 1 : 0) - zoom) * (1 - Math.exp(-dt * 4.5))
    if (reduced) {
      camera.position.copy(wantPos)
      look.copy(want)
    } else {
      const time = shot || zoom > 0.02 ? 0.5 : 0.3
      chase(camera.position, posSpeed, wantPos, time, dt)
      chase(look, lookSpeed, want, time, dt)
    }
    camera.lookAt(look)
    // Gambar digeser ke atas baris tombol, tanpa mengubah sudut pandang.
    if (zoom > 0.002) {
      const h = canvas.clientHeight
      camera.setViewOffset(canvas.clientWidth, h, 0, (panel / 2) * zoom, canvas.clientWidth, h)
    } else if (camera.view?.enabled) camera.clearViewOffset()
    renderer.render(scene, camera)
  }
  // Bahan disiapkan kartu grafis di belakang layar, jadi tombol tetap menanggapi.
  const ready = renderer.compileAsync(scene, camera).then(() => renderer.setAnimationLoop(draw))

  const ray = new THREE.Raycaster()
  const floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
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
    setAdat(id) {
      adat = id
      for (const v of variants) for (const key in v) v[key].visible = key === id
      life.setAdat(id)
      renderer.shadowMap.needsUpdate = dirty = true
    },
    leap() {
      if (!player || paused || player.position.y) return
      rise = 8.4
      spring = 2.6
      sound(2)
    },
    // Memberi salam: semua tamu menjawab, dari yang terdekat.
    greet() {
      if (!player || paused || salam > 0) return
      salam = 2.6
      dancing = 0
      life.greet(player.position)
      sound(0)
    },
    // Menari sampai pemain berjalan lagi; tamu di sekitar ikut.
    dance() {
      if (!player || paused) return
      dancing = dancing > 0 ? 0 : 14
      target = null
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
      if (wide) slide = shot?.photo ? shot.x - m.x - x : shot ? slide : 0
      shot = { id, up, x: m.x + x, y, z: PLACES.find((p) => p.id === m.id).z + z, w, h, far: wide ? 11 : undefined, photo: id === 'galeri' && i }
      life.clear({ x: shot.x, z: shot.z, w: w + 0.8, far: 13 })
      // Tempat lain yang berdiri di antara kamera dan tujuan ikut disembunyikan.
      for (const o of markers) o.group.visible = o === m || Math.abs(o.group.position.x - shot.x) > Math.max(5, w / 2 + 2) || o.group.position.z < shot.z + 1 || o.group.position.z > shot.z + 12
      const shown = boards.photos.find((f) => f.id === id && f.part === i)
      if (shown && !shown.sharp) {
        shown.sharp = true
        shown.load(kecil(shown.src), 210).then(() => shown.load(shown.src, 420))
      }
      if (id === 'acara') boards.acara.userData.write(naskah(id, i, guest))
      if (id === 'penutup' && !boards.penutup.visible) framed = 0
      boards.penutup.visible = id === 'penutup'
      target = null
      dancing = 0
      keys.clear()
      input.x = input.y = 0
    },
    // Foto bersama mempelai, dibingkai seperti cetakan. Mengembalikan gambar JPEG.
    photograph(caption) {
      const hidden = [arrow, spot, life.talks, ...markers.flatMap((m) => [m.label, m.ring])].filter((o) => o?.visible)
      const at = player.position.clone()
      const turn = player.rotation.y
      const from = camera.position.clone()
      hidden.forEach((o) => (o.visible = false))
      frame.visible = false
      framed = 0
      markers.forEach((m) => (m.group.visible = m.id === 'penutup' || m.id === 'galeri'))
      life.clear({ x: 0, z: -15, w: 6, far: 16 })
      player.position.set(-2.5, 0, -12.5)
      player.rotation.y = 0.2
      player.scale.setScalar(1)
      player.visible = true
      const u = player.userData
      Object.assign(u, { greet: 1, lean: 0, squash: 0 })
      food.hide()
      u.blob.position.y = 0.05
      u.walk(0, 0, 1)
      camera.clearViewOffset()
      renderer.setPixelRatio(1)
      renderer.setSize(1000, 1100, false)
      camera.aspect = 1000 / 1100
      camera.fov = 40
      camera.position.set(-0.85, 2.7, -4.6)
      camera.lookAt(-0.85, 1.95, -13.6)
      camera.updateProjectionMatrix()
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
      // Kembalikan semuanya seperti semula.
      hidden.forEach((o) => (o.visible = true))
      player.position.copy(at)
      player.rotation.y = turn
      u.greet = 0
      camera.position.copy(from)
      renderer.setPixelRatio(ratio)
      resize()
      life.clear(shot && { x: shot.x, z: shot.z, w: shot.w + 0.8, far: 12 })
      frame.userData.show(paper)
      frame.visible = true
      return paper.toDataURL('image/jpeg', 0.9)
    },
    fireworks() {
      if (!reduced) rockets = 14
    },
    choose(i) {
      chosen = i
      lineup.forEach((p, j) => (p.visible = j === i))
      if (!player || player === lineup[i]) return
      // Berganti baju di tempat, saat adatnya diganti di tengah jalan.
      const { position, rotation, scale } = player
      player = lineup[i]
      player.position.copy(position)
      player.rotation.copy(rotation)
      player.scale.copy(scale)
      food.carry(player)
    },
    start() {
      player = lineup[chosen]
      player.position.set(0, 0, 18.6) // tepat di gerbang: tombol Buka pertama langsung muncul
      player.rotation.y = Math.PI
      food.carry(player)
    },
    // Ketuk tanah untuk berjalan ke sana, atau ketuk orang dan benda untuk menyapanya. Tahan untuk terus berjalan.
    tap(clientX, clientY, held) {
      if (!player || paused) return
      aim(clientX, clientY)
      if (!held && life.poke(ray.ray)) return
      const hung = held || player.position.distanceTo(wall) > 13 ? 0 : photoAt(clientX, clientY)
      if (hung) return onPhoto(hung)
      const hit = ray.ray.intersectPlane(floor, new THREE.Vector3())
      if (hit) target = { x: hit.x, z: hit.z }
    },
    photoAt,
    dishAt,
    point: (i) => (picked = i),
    hold: food.hold,
    pick: food.pick,
    put: food.put,
    eat() {
      food.eat()
      if (Math.random() < 0.4) life.comment(player.position, 'Selamat makan!')
    },
    toss() {
      food.toss()
      life.comment(player.position, 'Sayang, jangan dibuang.')
    },
    fromMusic: () => (player ? Math.hypot(player.position.x - (RACKS[0][0] + RACKS[1][0]) / 2, player.position.z - RACKS[0][1]) : 99),
    // Mengganti tulisan papan di depan pelaminan.
    write: (blocks) => boards.penutup.userData.write(blocks),
    // Yang tidak perlu ditunggu tamu: huruf undangan, lalu foto kecil satu per satu.
    async furnish() {
      for (const list of [HURUF.filter((f) => !f.includes('Amiri')), HURUF.filter((f) => f.includes('Amiri'))]) {
        await Promise.allSettled(list.map((f) => document.fonts.load(f, f.includes('Amiri') ? couple.salamArab : 'Aa')))
        await rewrite()
      }
      for (const f of boards.photos) if (!f.sharp) await f.load(kecil(f.src), 210)
    },
    // Menggeser dinding galeri mengikuti jari.
    pan(dx) {
      if (shot?.far) slide -= (dx / canvas.clientHeight) * 2 * Math.tan((camera.fov * Math.PI) / 360) * (camera.position.z - shot.z)
    },
    jump(id) {
      const m = markers.find((m) => m.id === id)
      if (!m || !player) return
      target = null
      rise = 0
      player.position.set(m.x, 0, m.z + 0.3)
      player.rotation.y = Math.PI
    },
    visit(id) {
      const m = markers.find((m) => m.id === id)
      if (!m) return
      if (!m.done) this.cheer()
      m.done = true
      m.glow.color.set(0x2f8f5b)
    },
    cheer(at = player.position) {
      if (!reduced) {
        for (let i = 0; i < 26; i++) {
          const color = [0xf6c453, 0xe8566f, 0xfff3d9, 0x4cae62][i % 4]
          fx.emit(at.clone().setY(2.4), color, { up: 7, spread: 5, life: 1.4, gravity: 9, grow: 0, size: 0.9 })
        }
      }
    },
    // Kedua mempelai menyambut ucapan yang baru dikirim.
    thank() {
      this.cheer(new THREE.Vector3(0, 0, -12.4))
      sound(7)
    },
    pause(v) {
      paused = asleep = v
      if (v) {
        target = null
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
