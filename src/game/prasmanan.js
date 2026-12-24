// Meja prasmanan dan makanan yang bisa dibawa: diambil, dimakan, ditaruh, disimpan, dibuang.
import * as THREE from 'three'
import { mesh, ball, box, cyl, cone, capsule, lathe, hoop, outlined, textTexture, merge } from './toon.js'
import { songket, batik } from './people.js'
import { HIDANGAN, SUAPAN } from './tata.js'
import { step } from './move.js'

const GOLD = 0xf2bb45
const RED = 0xb3262b
const IVORY = 0xfff3d9
const LEAF = 0x4f9e52

const tilt = (m, x, y, z) => (m.rotation.set(x, y, z), m)
const flat = (m, y) => (m.scale.set(1, y, 1), m)
// n benda berjajar melingkar.
const ring = (n, r, make) => Array.from({ length: n }, (_, i) => make(Math.cos((i / n) * 6.283) * r, Math.sin((i / n) * 6.283) * r, i))
const glass = (bottom, top) => [cyl(0.13, 0.11, 0.16, bottom, 0, 0.12, 0, 14), cyl(0.155, 0.13, 0.2, top, 0, 0.3, 0, 14)]

// Isi piring. Jari-jari piringnya 0.34, dan makanannya mulai di tinggi 0.04.
const ISI = {
  rendang: () => [
    ...ring(5, 0.14, (x, z, i) => flat(ball(0.1, i % 2 ? 0x6e3a20 : 0x54291a, x, 0.1, z), 0.8)),
    ball(0.11, 0x6e3a20, 0, 0.19, 0),
    tilt(capsule(0.02, 0.16, 0xd62f22, 0.05, 0.3, 0.03), 1.4, 0.6, 0),
    tilt(flat(ball(0.07, LEAF, -0.08, 0.27, 0.06), 0.25), 0.3, 0, 0.3),
  ],
  teh: () => [...glass(0x9a4d1f, 0xd9964a), flat(ball(0.15, 0xfff0cf, 0, 0.4, 0), 0.5), tilt(cyl(0.08, 0.08, 0.025, 0x9bd066, 0.15, 0.42, 0.03, 14), 1.5, 0, 0.3)],
  dendeng: () => [
    ...[[-0.08, 0.08, 0.05], [0.1, 0.1, -0.06], [0, 0.16, 0.03]].map(([x, y, z], i) => tilt(box(0.3, 0.05, 0.2, i % 2 ? 0x6a3020 : 0x54241a, x, y, z), 0.1, i * 0.9, 0.08)),
    ...ring(9, 0.15, (x, z, i) => ball(0.036, i % 3 ? 0xd62f22 : 0xf0492f, x * (0.5 + (i % 3) * 0.3), 0.2 - (i % 3) * 0.02, z * 0.8)),
  ],
  sate: () => [
    cyl(0.25, 0.25, 0.03, 0xe0982e, 0, 0.07, 0, 20),
    ...[-0.11, 0, 0.11].flatMap((z) => [tilt(capsule(0.012, 0.5, 0xe8c98a, 0.05, 0.13, z), 0, 0, 1.57), ...[-0.13, -0.03, 0.07].map((x) => ball(0.056, 0x8a4a24, x, 0.13, z))]),
  ],
  lamang: () => [
    ...[[-0.17, -0.06], [-0.05, -0.14], [-0.16, 0.12]].flatMap(([x, z]) => [cyl(0.085, 0.085, 0.13, LEAF, x, 0.11, z, 14), cyl(0.068, 0.068, 0.15, 0xfffaf0, x, 0.11, z, 14)]),
    ...ring(7, 0.08, (x, z, i) => ball(0.052, i % 2 ? 0x3a1430 : 0x5a2048, 0.13 + x, 0.08 + (i % 3) * 0.03, 0.05 + z)),
  ],
  kuning: () => [
    cone(0.19, 0.36, 0xf7c531, 0, 0.23, 0, 18),
    cone(0.06, 0.12, LEAF, 0, 0.38, 0, 12),
    ...ring(8, 0.23, (x, z, i) => flat(ball(0.05, [0xd62f22, 0x9bd066, 0xfff3d9, 0xb8652a][i % 4], x, 0.08, z), 0.7)),
  ],
  dawet: () => [...glass(0x8a4a22, 0xfbf0e0), ...ring(5, 0.08, (x, z) => ball(0.042, 0x6fb544, x, 0.41, z)), box(0.09, 0.09, 0.09, 0xe4f4f6, 0.01, 0.44, 0)],
  gudeg: () => [
    flat(ball(0.14, 0xfffaf0, -0.12, 0.07, -0.08), 0.8),
    ...ring(6, 0.08, (x, z, i) => ball(0.065, i % 2 ? 0x8a4b22 : 0x6f3818, 0.11 + x, 0.1 + (i % 2) * 0.04, -0.03 + z)),
    flat(ball(0.09, 0xc98a55, -0.05, 0.1, 0.15), 0.8),
    flat(ball(0.045, GOLD, -0.05, 0.165, 0.16), 0.4),
    ...[0.08, 0.16].map((x) => ball(0.045, 0xe0632a, x, 0.08, 0.16)),
  ],
  ingkung: () => {
    const body = ball(0.17, 0xc9822f, 0, 0.17, 0)
    body.scale.set(1.15, 0.85, 1)
    return [
      ...ring(6, 0.22, (x, z) => flat(ball(0.08, LEAF, x, 0.06, z), 0.35)),
      body,
      ...[-1, 1].flatMap((s) => [tilt(capsule(0.055, 0.12, 0xb86f24, 0.15, 0.17, 0.1 * s), 0, 0, 1.2), ball(0.032, IVORY, 0.27, 0.21, 0.1 * s), flat(ball(0.07, 0xb86f24, -0.03, 0.2, 0.15 * s), 0.7)]),
    ]
  },
  klepon: () => [...ring(5, 0.14, (x, z) => ball(0.08, 0x6fb544, x, 0.11, z)), ball(0.08, 0x7cc24f, 0, 0.21, 0), ...ring(14, 0.17, (x, z, i) => ball(0.018, 0xffffff, x * (i % 2 ? 1 : 0.55), i % 2 ? 0.18 : 0.25, z * (i % 2 ? 1 : 0.55)))],
}

const made = new Map()
// Sepiring makanan: anak pertama piringnya, anak kedua isinya.
function dish(id) {
  if (!made.has(id)) {
    const plate = new THREE.Group()
    plate.add(outlined(lathe([[0.001, 0], [0.2, 0], [0.33, 0.06], [0.34, 0.09], [0.2, 0.04], [0.001, 0.04]], IVORY)))
    plate.add(tilt(hoop(0.335, 0.014, GOLD, 0, 0.09, 0), Math.PI / 2, 0, 0))
    const g = new THREE.Group()
    g.add(merge(plate), merge(new THREE.Group().add(...ISI[id]())))
    g.traverse((o) => (o.castShadow = false))
    made.set(id, g)
  }
  return made.get(id).clone()
}
const fill = (item, left) => (item.children[1].scale.setScalar(0.4 + (0.6 * left) / SUAPAN), item)

// Letak lima hidangan di meja: tiga di rak belakang, dua di depan.
export const LETAK = [[-1.2, 1.6, -0.35], [0, 1.6, -0.35], [1.2, 1.6, -0.35], [-0.65, 1, 0.42], [0.65, 1, 0.42]]
export const TEMPAT_SAMPAH = [2.5, 0.35]

export function meja(adat) {
  const jawa = adat === 'jawa'
  const g = new THREE.Group()
  const cloth = jawa ? batik('#8f5128') : songket('#8c1f2b')
  // Taplak berhenti di dalam papan meja, dan kedua taplak tidak bertumpuk: bidang yang setinggi akan berkedip.
  g.add(outlined(box(3.7, 0.97, 0.76, cloth, 0, 0.485, 0.395), 0.03), outlined(box(3.7, 1.57, 0.7, cloth, 0, 0.785, -0.4), 0.03))
  // Kain latar, supaya yang berdiri di belakang tidak terlihat di sela hidangan.
  g.add(box(3.7, 2.5, 0.05, new THREE.MeshBasicMaterial({ color: jawa ? 0xe2c493 : 0xf0d3a0 }), 0, 2.8, -0.9))
  for (const [y, z, d] of [[1, 0.35, 0.92], [1.6, -0.4, 0.76]]) g.add(box(3.8, 0.06, d, jawa ? 0x6b3a1e : GOLD, 0, y - 0.03, z))
  // Pucuk rebung di tepi taplak.
  for (let i = 0; i < 12; i++) {
    const tooth = cone(0.14, 0.26, jawa ? IVORY : GOLD, -1.65 + i * 0.3, 0.82, 0.78, 3)
    tooth.rotation.set(Math.PI, 0, 0)
    tooth.scale.z = 0.12
    g.add(tooth)
  }
  // Atap kain berlajur.
  for (const x of [-1.85, 1.85]) g.add(outlined(cyl(0.07, 0.09, 4, 0x8a4a2b, x, 2, -0.7)), ball(0.12, GOLD, x, 4.45, -0.95))
  const stripes = jawa ? [0x6b3a1e, IVORY] : [RED, IVORY]
  for (let i = 0; i < 9; i++) {
    const x = -1.8 + i * 0.45
    g.add(tilt(box(0.45, 0.06, 1.5, stripes[i % 2], x, 4.1, -0.35), 0.42, 0, 0), tilt(cyl(0.225, 0.225, 0.05, stripes[i % 2], x, 3.77, 0.34, 16), Math.PI / 2, 0, 0))
  }
  const still = merge(g)
  still.userData.dishes = HIDANGAN[adat].map(({ id, name }, i) => {
    const [x, y, z] = LETAK[i]
    const d = dish(id)
    d.position.set(x, y, z)
    d.scale.setScalar(1.25)
    const map = textTexture(320, 80, (c, w, h) => {
      c.fillStyle = '#fff3d9'
      c.fillRect(0, 0, w, h)
      c.strokeStyle = '#8a4a2b'
      c.lineWidth = 8
      c.strokeRect(0, 0, w, h)
      c.fillStyle = '#43120f'
      c.font = '600 42px "Jost Variable", system-ui, sans-serif'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(name, w / 2, h / 2 + 2, w - 24)
    })
    still.add(d, mesh(new THREE.PlaneGeometry(0.88, 0.22), new THREE.MeshBasicMaterial({ map }), x, y - 0.17, z > 0 ? 0.81 : -0.02))
    return d
  })
  return still
}

export function tempatSampah() {
  const [x, z] = TEMPAT_SAMPAH
  return [outlined(cyl(0.34, 0.27, 0.8, 0x3f8a4a, x, 0.4, z)), cyl(0.3, 0.3, 0.02, 0x23391f, x, 0.81, z), tilt(hoop(0.34, 0.04, 0x2f6b39, x, 0.8, z), Math.PI / 2, 0, 0)]
}

// Makanan di tangan, di tanah, dan yang sedang melayang ke tempat sampah.
// onHold dipanggil tiap isi tangan berubah, onLaid saat ada makanan di dekat kaki.
export function jamuan(scene, { fx, reduced, colliders, sound, bin, onHold, onLaid }) {
  let held = null // { id, left, item }
  let owner = null
  let bite = 0 // sisa waktu menyuap
  let close = null
  const laid = []
  const flying = []
  const tell = () => onHold(held && { id: held.id, left: held.left })
  const at = new THREE.Vector3()
  const crumbs = (n) => {
    if (!reduced && held) for (let i = 0; i < n; i++) fx.emit(held.item.getWorldPosition(at), i % 2 ? GOLD : IVORY, { up: 2.4, spread: 2.4, life: 0.5, gravity: 7, grow: 0, size: 0.5 })
  }
  const drop = () => {
    held?.item.removeFromParent()
    held = null
    bite = 0
  }
  const api = {
    carry(player) {
      owner = player
      if (held) owner.userData.rig.add(held.item)
    },
    hold(id, left = SUAPAN) {
      drop()
      if (id) {
        const item = fill(dish(id), left)
        item.scale.setScalar(0.95)
        held = { id, left, item }
        owner.userData.rig.add(item)
        owner.rotation.y = 0 // menghadap kamera, supaya bawaannya terlihat
        sound(3)
      }
      tell()
    },
    eat() {
      if (held && !bite) bite = 0.8
    },
    put() {
      if (!held?.left) return
      const { id, left, item } = held
      const to = step(owner.position, -1.15, -0.5, colliders) // di sisi kiri layar, bebas dari tombol
      drop()
      item.position.set(to.x, 0.06, to.z)
      item.rotation.set(0, 0, 0)
      scene.add(item)
      laid.push({ id, left, item })
      sound(1)
      tell()
    },
    pick() {
      const found = close
      if (!found) return
      laid.splice(laid.indexOf(found), 1)
      found.item.removeFromParent()
      api.hold(found.id, found.left)
    },
    toss() {
      if (!held?.left) return
      const { item } = held
      const from = item.getWorldPosition(new THREE.Vector3())
      drop()
      const turn = owner.rotation.y
      const near = Math.hypot(bin.x - from.x, bin.z - from.z) < 9
      item.position.copy(from)
      scene.add(item)
      flying.push({ item, from, to: near ? bin : new THREE.Vector3(from.x + Math.sin(turn) * 2.4, 0.1, from.z + Math.cos(turn) * 2.4), t: 0 })
      tell()
    },
    hide() {
      if (held) held.item.visible = false
    },
    // Dipanggil setelah gerak badan dihitung, supaya kedua tangan tetap memegang piring.
    update(dt, busy) {
      if (held) {
        const k = bite ? Math.sin((bite / 0.8) * Math.PI) : 0
        held.item.visible = true
        held.item.position.set(0, 0.92 + k * 0.42, 0.68 + k * 0.1)
        held.item.rotation.x = -k * 0.35
        owner.userData.arms.forEach((arm, i) => arm.rotation.set(-1.25 - k * 0.65, 0, i ? 0.12 : -0.12))
        if (bite) {
          const before = bite
          bite = Math.max(0, bite - dt)
          if (!busy) owner.rotation.y -= Math.atan2(Math.sin(owner.rotation.y), Math.cos(owner.rotation.y)) * Math.min(1, dt * 12)
          if (before > 0.4 && bite <= 0.4) {
            held.left--
            fill(held.item, held.left)
            crumbs(8)
            sound(held.left)
            if (held.left) tell()
          }
          if (!bite) {
            if (!held.left) drop()
            tell()
          }
        }
      }
      for (const f of [...flying]) {
        f.t = Math.min(1, f.t + dt / (reduced ? 0.01 : 0.75))
        f.item.position.lerpVectors(f.from, f.to, f.t)
        f.item.position.y += Math.sin(f.t * Math.PI) * 1.6
        f.item.rotation.x = f.t * 7
        if (f.t < 1) continue
        flying.splice(flying.indexOf(f), 1)
        f.item.removeFromParent()
        sound(0)
        if (!reduced) for (let i = 0; i < 8; i++) fx.emit(f.to, 0xf3ddb0, { up: 1.6, spread: 2.4, life: 0.5, grow: 2 })
      }
      let best = null
      for (const l of laid) {
        const d = Math.hypot(l.item.position.x - owner.position.x, l.item.position.z - owner.position.z)
        if (d < 1.9 && (!best || d < best.d)) best = { l, d }
      }
      if ((best?.l ?? null) !== close) {
        close = best?.l ?? null
        onLaid(close?.id ?? null)
      }
    },
  }
  return api
}
