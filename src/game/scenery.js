// Taman pesta di Pasia Tiku: rumput, pantai, alun-alun, jalan, dan hiasannya. Latar jauh ada di horizon.js.
import * as THREE from 'three'
import { mat, mesh, ball, cyl, cone, canvasTexture, merge, flexible, windy, wind, gust } from './toon.js'
import { horizon, palm, tree, flat, tiled, basic, doubled, rand, between } from './horizon.js'
import { ROADS, ROAD, PLAZA, MARAWA, TORCHES, PAYUNG, TREES } from './tata.js'

const GOLD = 0xf2bb45
const RED = 0xb3262b
const IVORY = 0xfff3d9
export const HORIZON = 0xffd2a1

const dot = (g, x, y, r, color) => {
  g.fillStyle = color
  g.beginPath()
  g.arc(x, y, r, 0, Math.PI * 2)
  g.fill()
}

/* ---------- benda ---------- */

// Marawa: umbul-umbul Minang, hitam merah kuning.
function marawa() {
  const g = new THREE.Group()
  g.add(cyl(0.07, 0.09, 6, 0xc9974f, 0, 3, 0, 8), ball(0.16, GOLD, 0, 6.1, 0))
  ;[0x2b1a14, RED, GOLD].forEach((c, i) => {
    const geo = new THREE.PlaneGeometry(0.34, 3.4 - i * 0.2, 1, 14)
    const pos = geo.attributes.position
    for (let v = 0; v < pos.count; v++) pos.setZ(v, Math.sin(pos.getY(v) * 2.4 + i * 0.6) * 0.13)
    geo.computeVertexNormals()
    g.add(flexible(mesh(geo, doubled(c), 0.26 + i * 0.34, 4.2 + i * 0.1, 0), (x) => 0.4 * (x + 0.17 + i * 0.34))) // terikat di tiang, bebas di tepi luar
  })
  return g
}

// Penjor: bambu melengkung berhias janur kuning, penanda hajatan Jawa.
function penjor() {
  const g = new THREE.Group()
  const pole = new THREE.CatmullRomCurve3(
    [[0, 0], [0, 2.4], [0.1, 4.6], [0.75, 6.1], [1.6, 6.2], [2.1, 5.4]].map(([x, y]) => new THREE.Vector3(x, y, 0)),
  )
  g.add(mesh(new THREE.TubeGeometry(pole, 16, 0.07, 6), 0xc9a24f))
  for (let i = 0; i < 16; i++) {
    const p = pole.getPoint(0.42 + (i / 15) * 0.58)
    const len = 0.75 + (i % 3) * 0.22
    for (const s of [-1, 1]) {
      const leaf = mesh(new THREE.PlaneGeometry(0.13, len), doubled(i % 2 ? 0xf0dc55 : 0xc8d451), p.x + s * 0.12, p.y - len / 2, s * 0.08)
      leaf.rotation.set(0, s * 0.5, s * 0.28)
      g.add(flexible(leaf, (_, y) => 0.45 * (0.5 - y / len)))
    }
  }
  const tip = pole.getPoint(1)
  g.add(ball(0.17, GOLD, tip.x, tip.y - 0.1, 0), ball(0.12, 0xe8566f, tip.x, tip.y - 0.38, 0))
  return g
}

// Payung hias bertingkat.
function payung(color) {
  const g = new THREE.Group()
  g.add(cyl(0.06, 0.07, 3.4, 0xc9974f, 0, 1.7, 0, 8))
  g.add(cone(1.25, 0.6, color, 0, 3.2, 0, 16), cone(0.75, 0.45, GOLD, 0, 3.6, 0, 16), ball(0.12, color, 0, 3.92, 0))
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2
    g.add(flexible(mesh(new THREE.SphereGeometry(0.07, 6, 4), i % 2 ? GOLD : IVORY, Math.cos(a) * 1.22, 2.84, Math.sin(a) * 1.22), () => 0.1))
  }
  return g
}

function sprinkle(scene, geo, material, spots, colors, place) {
  const inst = new THREE.InstancedMesh(geo, material, spots.length)
  const dummy = new THREE.Object3D()
  const color = new THREE.Color()
  spots.forEach(([x, z], i) => {
    place(dummy, x, z)
    dummy.updateMatrix()
    inst.setMatrixAt(i, dummy.matrix)
    inst.setColorAt(i, color.set(colors[(rand() * colors.length) | 0]))
  })
  inst.receiveShadow = true
  scene.add(inst)
}

/* ---------- susunan ---------- */

export function scenery(scene, colliders, places, { reduced, variants }) {
  const far = horizon(scene, { reduced, variants })
  const still = new THREE.Group() // benda diam, digabung di akhir
  const minang = new THREE.Group() // benda diam milik satu adat
  const jawa = new THREE.Group()

  // Halaman rumput, pasir, dan buih.
  const grass = tiled(512, 8, 8, (g, w) => {
    g.fillStyle = '#86c25a'
    g.fillRect(0, 0, w, w)
    for (let i = 0; i < 160; i++) dot(g, rand() * w, rand() * w, 8 + rand() * 30, i % 2 ? 'rgba(150,205,95,0.35)' : 'rgba(105,170,75,0.28)')
    g.strokeStyle = 'rgba(70,135,60,0.45)'
    g.lineWidth = 2
    for (let i = 0; i < 420; i++) {
      const x = rand() * w
      const y = rand() * w
      g.beginPath()
      g.moveTo(x - 3, y - 6)
      g.lineTo(x, y)
      g.lineTo(x + 3, y - 7)
      g.stroke()
    }
  })
  still.add(flat(new THREE.CircleGeometry(31, 72), new THREE.MeshToonMaterial({ map: grass }), 0))
  const sand = tiled(256, 14, 14, (g, w) => {
    g.fillStyle = '#f3d9a2'
    g.fillRect(0, 0, w, w)
    for (let i = 0; i < 500; i++) dot(g, rand() * w, rand() * w, 1 + rand() * 2.5, i % 3 ? 'rgba(196,150,92,0.35)' : 'rgba(255,246,220,0.7)')
  })
  still.add(flat(new THREE.RingGeometry(31, 37, 72), new THREE.MeshToonMaterial({ map: sand }), -0.02))
  const foam = [0, 1].map((i) => {
    const m = flat(new THREE.RingGeometry(37, 37.6 - i * 0.25, 90), basic(IVORY, { transparent: true, depthWrite: false }), -0.44 + i * 0.02)
    scene.add(m)
    return m
  })

  // Alun-alun bermotif pucuk rebung, ciri songket.
  const plaza = canvasTexture(1024, 1024, (g, w) => {
    const c = w / 2
    const teeth = (n, out, inn, color) => {
      g.fillStyle = color
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2
        const half = (Math.PI / n) * 0.85
        g.beginPath()
        g.moveTo(c + Math.cos(a) * inn, c + Math.sin(a) * inn)
        g.lineTo(c + Math.cos(a - half) * out, c + Math.sin(a - half) * out)
        g.lineTo(c + Math.cos(a + half) * out, c + Math.sin(a + half) * out)
        g.fill()
      }
    }
    dot(g, c, c, 512, '#8a3b2c')
    dot(g, c, c, 498, '#f2bb45')
    dot(g, c, c, 482, '#a8322c')
    teeth(48, 478, 408, '#f7dfae')
    dot(g, c, c, 392, '#f2bb45')
    dot(g, c, c, 378, '#f5d9a4')
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2
      g.save()
      g.translate(c + Math.cos(a) * 318, c + Math.sin(a) * 318)
      g.rotate(a)
      g.fillStyle = i % 2 ? '#c4553d' : '#2f8f5b'
      g.beginPath()
      g.moveTo(0, -22)
      g.lineTo(34, 0)
      g.lineTo(0, 22)
      g.lineTo(-34, 0)
      g.fill()
      g.restore()
    }
    dot(g, c, c, 250, '#c4553d')
    teeth(24, 244, 160, '#f7dfae')
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2
      dot(g, c + Math.cos(a) * 88, c + Math.sin(a) * 88, 52, i % 2 ? '#f2bb45' : '#f7dfae')
    }
    dot(g, c, c, 84, '#a8322c')
    dot(g, c, c, 42, '#f2bb45')
  })
  minang.add(flat(new THREE.CircleGeometry(8.5, 72), new THREE.MeshToonMaterial({ map: plaza }), 0.03))

  // Versi Jawa: batik kawung warna sogan.
  const kawung = canvasTexture(1024, 1024, (g, w) => {
    const c = w / 2
    dot(g, c, c, 512, '#4a2816')
    dot(g, c, c, 498, '#e0a94a')
    dot(g, c, c, 480, '#6b3f1f')
    for (let i = 0; i < 44; i++) {
      const a = (i / 44) * Math.PI * 2
      dot(g, c + Math.cos(a) * 450, c + Math.sin(a) * 450, 17, i % 2 ? '#e0a94a' : '#f3e0b5')
    }
    dot(g, c, c, 420, '#e0a94a')
    g.save()
    g.beginPath()
    g.arc(c, c, 406, 0, Math.PI * 2)
    g.clip()
    g.fillStyle = '#7d4a26'
    g.fillRect(0, 0, w, w)
    const cell = 102
    for (let y = -4; y <= 4; y++) {
      for (let x = -4; x <= 4; x++) {
        for (let k = 0; k < 4; k++) {
          g.save()
          g.translate(c + x * cell, c + y * cell)
          g.rotate(Math.PI / 4 + (k * Math.PI) / 2)
          g.fillStyle = '#f3e0b5'
          g.beginPath()
          g.ellipse(36, 0, 31, 19, 0, 0, Math.PI * 2)
          g.fill()
          g.fillStyle = '#7d4a26'
          g.beginPath()
          g.ellipse(36, 0, 17, 4, 0, 0, Math.PI * 2)
          g.fill()
          g.restore()
        }
        dot(g, c + x * cell, c + y * cell, 8, '#e0a94a')
      }
    }
    g.restore()
    dot(g, c, c, 124, '#e0a94a')
    dot(g, c, c, 112, '#4a2816')
    g.fillStyle = '#f3e0b5'
    for (let i = 0; i < 8; i++) {
      g.save()
      g.translate(c, c)
      g.rotate((i / 8) * Math.PI * 2)
      g.beginPath()
      g.ellipse(62, 0, 36, 17, 0, 0, Math.PI * 2)
      g.fill()
      g.restore()
    }
    dot(g, c, c, 24, '#e0a94a')
  })
  jawa.add(flat(new THREE.CircleGeometry(8.5, 72), new THREE.MeshToonMaterial({ map: kawung }), 0.03))

  // Jalan batu dari alun-alun ke tiap tempat.
  const cobble = canvasTexture(256, 256, (g, w) => {
    g.fillStyle = '#d9b27a'
    g.fillRect(0, 0, w, w)
    for (let row = 0; row < 5; row++) {
      for (let col = -1; col < 4; col++) {
        const x = col * 72 + (row % 2) * 36 + 6
        g.fillStyle = ['#f4dcab', '#eecf99', '#f8e6bf'][(rand() * 3) | 0]
        g.beginPath()
        g.roundRect(x + rand() * 4, row * 51 + 4, 62, 43, 16)
        g.fill()
      }
    }
  })
  cobble.wrapT = THREE.RepeatWrapping
  // Semua jalan lurus. Yang melintang sedikit lebih tinggi, supaya persimpangannya tidak berkedip.
  const paved = (width, y, make) =>
    ROADS.forEach(([x1, z1, x2, z2], i) => {
      const len = Math.hypot(x2 - x1, z2 - z1) + width
      const road = flat(new THREE.PlaneGeometry(width, len), make(len), y + (i ? 0.003 : 0), (x1 + x2) / 2, (z1 + z2) / 2)
      if (z1 === z2) road.rotation.z = Math.PI / 2
      still.add(road)
    })
  paved(ROAD, 0.01, () => mat(0xc99a63))
  paved(ROAD - 0.35, 0.018, (len) => {
    const map = cobble.clone()
    map.repeat.set(1, len / 2.3)
    return new THREE.MeshToonMaterial({ map })
  })
  // Alas pemusik, kembaran alas papan ayat di seberangnya.
  still.add(flat(new THREE.CircleGeometry(2.7, 40), mat(0xf2bb45), 0.006, 12.6, -3.6), flat(new THREE.CircleGeometry(2.5, 40), mat(0xa8322c), 0.009, 12.6, -3.6))

  // Tempat kosong: jauh dari tempat undangan, jalan, dan alun-alun.
  const open = (x, z, gap) =>
    Math.hypot(x, z) > PLAZA + 0.8 &&
    places.every((p) => Math.hypot(p.x - x, p.z + 1 - z) > gap) &&
    ROADS.every(([x1, z1, x2, z2]) => {
      const [dx, dz] = [x2 - x1, z2 - z1]
      const t = Math.min(1, Math.max(0, ((x - x1) * dx + (z - z1) * dz) / (dx * dx + dz * dz)))
      return Math.hypot(x - x1 - t * dx, z - z1 - t * dz) > ROAD / 2 + 0.5
    })
  const add = (obj, x, z, turn = 0, into = still) => {
    obj.position.set(x, 0, z)
    obj.rotation.y = turn
    into.add(obj)
  }

  // Kelapa melingkari pantai. Sisi selatan dikosongkan supaya tidak menutupi kamera.
  for (let i = 0; i < 34; i++) {
    const a = (i / 34) * Math.PI * 2 + 0.1
    const r = between(27.5, 33)
    const x = Math.sin(a) * r
    const z = Math.cos(a) * r
    if (z > 17 || (z < -18 && Math.abs(x) < 12)) continue
    add(palm(between(4, 7), between(-1.3, 1.3)), x, z, rand() * 6)
  }
  // Gundukan rumput di pinggir halaman, supaya tanahnya tidak rata.
  for (let i = 0; i < 17; i++) {
    const a = Math.PI * (0.56 + (i / 16) * 0.88)
    const x = Math.sin(a) * between(27, 30)
    const z = Math.cos(a) * 28
    if (z < -17 && Math.abs(x) < 13) continue
    const mound = mesh(new THREE.SphereGeometry(1, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2), i % 2 ? 0x7dbb55 : 0x93cb60, x, -0.15, z)
    mound.scale.set(between(3.2, 5), between(0.9, 1.9), between(2.4, 3.4))
    still.add(mound)
  }
  for (const [x, z, flowering] of TREES) {
    add(tree(flowering), x, z, rand() * 6)
    colliders.push({ x, z, r: 0.45 })
  }
  for (const [x, z] of PAYUNG) {
    add(payung(RED), x, z)
    colliders.push({ x, z, r: 0.2 })
  }
  // Kain dan janurnya selalu mengarah ke jalan utama.
  for (const [x, z] of MARAWA) {
    add(marawa(), x, z, x < 0 ? 0 : Math.PI, minang)
    add(penjor(), x, z, x < 0 ? 0 : Math.PI, jawa)
    colliders.push({ x, z, r: 0.15 })
  }
  // Semak berbunga mengapit tiap tempat, dan berjajar rapi di tepi halaman.
  const shrub = (x, z, size) => {
    for (const [dx, dz, k, c] of [[0, 0, 1, 0x57a74f], [0.75, 0.15, 0.7, 0x6dbc5c], [-0.7, 0.2, 0.65, 0x479447]]) {
      still.add(flexible(mesh(new THREE.SphereGeometry(size * k, 10, 7), c, x + dx * size, size * k * 0.75, z + dz * size), (_, y) => 0.09 * (y + size * k * 0.75)))
    }
    for (let j = 0; j < 5; j++) {
      still.add(flexible(mesh(new THREE.SphereGeometry(0.13, 6, 4), [0xe8566f, IVORY, 0xf29a3f][j % 3], x + ((j - 2) / 4) * size, size * (1.6 - Math.abs(j - 2) * 0.16), z + (j % 2) * 0.3 * size), () => 0.14 * size))
    }
    colliders.push({ x, z, r: size })
  }
  for (const p of places) if (p.box && !['penutup', 'ayat', 'prasmanan'].includes(p.id)) for (const x of [p.box[0] - 0.7, p.box[1] + 0.7]) shrub(p.x + x, p.z - 0.1, 0.5)
  for (let a = 40; a <= 320; a += 10) {
    const x = Math.sin((a * Math.PI) / 180) * 25.4
    const z = Math.cos((a * Math.PI) / 180) * 25.4
    if (z > -18 || Math.abs(x) > 13) shrub(x, z, 0.62)
  }

  // Rumpun rumput, bunga, dan kerikil pantai.
  const spots = (n, gap, radius = 29) => {
    const list = []
    while (list.length < n) {
      const x = between(-radius, radius)
      const z = between(-radius, radius)
      if (Math.hypot(x, z) < radius && open(x, z, gap)) list.push([x, z])
    }
    return list
  }
  const white = new THREE.MeshToonMaterial({ color: 0xffffff })
  const tuft = new THREE.ConeGeometry(0.09, 0.42, 5)
  tuft.setAttribute('sway', new THREE.Float32BufferAttribute(Array.from({ length: tuft.attributes.position.count }, (_, i) => (tuft.attributes.position.getY(i) > 0 ? 0.2 : 0)), 1))
  sprinkle(scene, tuft, windy(new THREE.MeshToonMaterial({ color: 0xffffff })), spots(700, 2.2), [0x6aad4a, 0x9bd066, 0x58993f], (d, x, z) => {
    d.position.set(x, 0.16, z)
    d.rotation.set(between(-0.25, 0.25), rand() * 6, between(-0.25, 0.25))
    d.scale.setScalar(between(0.6, 1.3))
  })
  sprinkle(scene, new THREE.SphereGeometry(0.1, 6, 4), white, spots(420, 2.6), [0xff8fa3, 0xfff6e0, 0xffc94f, 0xc99bf0], (d, x, z) => {
    d.position.set(x, 0.1, z)
    d.scale.set(1, 0.6, 1)
  })

  // Obor di tepi jalan masuk dan alun-alun.
  const torches = TORCHES
  for (const [x, z] of torches) {
    still.add(cyl(0.05, 0.07, 1.9, 0x8a5a3a, x, 0.95, z, 7), cyl(0.17, 0.1, 0.34, 0x5a3520, x, 1.95, z, 8))
    colliders.push({ x, z, r: 0.12 })
  }
  const flames = new THREE.InstancedMesh(new THREE.ConeGeometry(0.15, 0.6, 7), basic(0xffb347, { fog: false }), torches.length)
  const cores = new THREE.InstancedMesh(new THREE.ConeGeometry(0.08, 0.36, 6), basic(0xfff2b8, { fog: false }), torches.length)
  flames.frustumCulled = cores.frustumCulled = false
  scene.add(flames, cores)
  const dummy = new THREE.Object3D()

  scene.add(merge(still))
  const variant = { minang: merge(minang), jawa: merge(jawa) }
  scene.add(variant.minang, variant.jawa)
  variants.push(variant)

  // Dipanggil tiap bingkai. Gerak dimatikan bila pengguna meminta gerak dikurangi.
  return (t) => {
    const s = reduced ? 0 : t
    wind.value = s
    far(t)
    foam.forEach((f, i) => {
      const k = (Math.sin(s * 0.9 + i * 2) + 1) / 2
      f.scale.setScalar(1 + k * 0.014)
      f.material.opacity = 0.9 - k * 0.55
    })
    torches.forEach(([x, z], i) => {
      const k = 1 + Math.sin(s * 11 + i * 2) * 0.16 + Math.sin(s * 17 + i) * 0.1
      for (const [inst, lift] of [[flames, 2.38], [cores, 2.26]]) {
        const lean = 0.12 + 0.5 * gust(s, x, z) // api condong tertiup angin
        dummy.position.set(x + Math.sin(s * 6 + i) * 0.03 + lean * (lift - 2.08), lift, z + (inst === cores ? 0.1 : 0))
        dummy.rotation.z = -lean
        dummy.scale.set(1, k, 1)
        dummy.updateMatrix()
        inst.setMatrixAt(i, dummy.matrix)
        inst.instanceMatrix.needsUpdate = true
      }
    })
  }
}
