// Meja prasmanan dan makanan yang bisa dibawa: diambil, dimakan, ditaruh, disimpan, dibuang.
import * as THREE from 'three'
import { mesh, ball, box, cyl, cone, capsule, lathe, hoop, outlined, textTexture, merge } from './toon.js'
import { songket, batik, raih } from './people.js'
import { HIDANGAN, SUAPAN, hidangan } from './tata.js'
import { halus } from './tari.js'
import { step } from './move.js'

const GOLD = 0xf2bb45
const RED = 0xb3262b
const IVORY = 0xfff3d9
const LEAF = 0x4f9e52

const campur = (a, b, k) => a + (b - a) * k
const tilt = (m, x, y, z) => (m.rotation.set(x, y, z), m)
const flat = (m, y) => (m.scale.set(1, y, 1), m)
// n benda berjajar melingkar.
const ring = (n, r, make) => Array.from({ length: n }, (_, i) => make(Math.cos((i / n) * 6.283) * r, Math.sin((i / n) * 6.283) * r, i))
// Minuman digambar sebagai cairannya saja. Gelasnya bening dan dipasang di sepiring().
const cair = (m) => ((m.userData.sifat = 'cair'), m)
const apung = (m) => ((m.userData.sifat = 'apung'), m)
const atas = (m) => ((m.userData.atas = true), m)
const glass = (bottom, top) => [cair(cyl(0.13, 0.11, 0.16, bottom, 0, 0.12, 0, 14)), atas(cair(cyl(0.155, 0.13, 0.2, top, 0, 0.3, 0, 14)))]

// Suapan ke-n mengambil benda-benda ini, utuh. Yang tidak ditandai tersisa di piring: tusuk sate, tulang, daun, kuah.
const suap = (n, ...list) => (list.forEach((m) => (m.userData.suap = n)), list)
// Nasi: gundukan yang makin landai tiap kali disendok. lancip 1 = tumpeng, 0 = bulat.
const LANDAI = (u) => (1 - u * u) ** 0.6
const nasi = (color, r, h, x, z, lancip) => {
  const m = lathe(Array.from({ length: 11 }, (_, i) => [Math.max(0.001, r * (1 - i / 10)), h * campur(LANDAI(1 - i / 10), i / 10, lancip)]), color)
  m.position.set(x, 0.04, z)
  m.userData = { sifat: 'gunduk', r, h, x, z, lancip }
  return m
}

// Isi piring. Jari-jari piringnya 0.34, dan makanannya mulai di tinggi 0.04.
const ISI = {
  rendang: () => [
    ...ring(5, 0.14, (x, z, i) => suap([1, 2, 3, 3, 2][i], flat(ball(0.1, i % 2 ? 0x6e3a20 : 0x54291a, x, 0.1, z), 0.8))).flat(),
    ...suap(1, ball(0.11, 0x6e3a20, 0, 0.19, 0), tilt(capsule(0.02, 0.16, 0xd62f22, 0.05, 0.3, 0.03), 1.4, 0.6, 0), tilt(flat(ball(0.07, LEAF, -0.08, 0.27, 0.06), 0.25), 0.3, 0, 0.3)),
  ],
  teh: () => [...glass(0x9a4d1f, 0xd9964a), apung(flat(ball(0.145, 0xfff0cf, 0, 0.4, 0), 0.5)), tilt(cyl(0.08, 0.08, 0.025, 0x9bd066, 0.17, 0.46, 0.03, 14), 1.5, 0, 0.3)],
  // Tiap lembar dendeng diambil bersama cabai di atasnya, dari yang teratas.
  dendeng: () =>
    [[0, 0.17, 0.03], [0.1, 0.115, -0.06], [-0.08, 0.065, 0.05]].flatMap(([x, y, z], i) =>
      suap(i + 1, tilt(box(0.3, 0.05, 0.2, i % 2 ? 0x54241a : 0x6a3020, x, y, z), 0.1, i * 0.9, 0.08), ...ring(4, 0.075, (dx, dz, k) => ball(0.034, k % 2 ? 0xd62f22 : 0xf0492f, x + dx, y + 0.035, z + dz * 0.8))),
    ),
  sate: () => [
    cyl(0.25, 0.25, 0.03, 0xe0982e, 0, 0.07, 0, 20),
    ...[0.11, 0, -0.11].flatMap((z, i) => [tilt(capsule(0.012, 0.5, 0xe8c98a, 0.05, 0.13, z), 0, 0, 1.57), ...suap(i + 1, ...[-0.13, -0.03, 0.07].map((x) => ball(0.056, 0x8a4a24, x, 0.13, z)))]),
  ],
  lamang: () => [
    ...[[-0.16, 0.12], [-0.17, -0.06], [-0.05, -0.14]].flatMap(([x, z], i) => suap(i + 1, cyl(0.085, 0.085, 0.13, LEAF, x, 0.11, z, 14), cyl(0.068, 0.068, 0.15, 0xfffaf0, x, 0.11, z, 14))),
    ...ring(7, 0.08, (x, z, i) => suap(3 - (i % 3), ball(0.052, i % 2 ? 0x3a1430 : 0x5a2048, 0.13 + x, 0.08 + (i % 3) * 0.03, 0.05 + z))).flat(),
  ],
  kuning: () => [
    nasi(0xf7c531, 0.19, 0.38, 0, 0, 1),
    ...suap(1, cone(0.06, 0.12, LEAF, 0, 0.4, 0, 12)),
    ...[1, 2, 3].flatMap((n) => suap(n, ball(0.055, 0xf7c531, 0, 0.1, 0))), // sesuap nasi, tersembunyi di dalam gundukan
    ...ring(8, 0.23, (x, z, i) => suap([1, 2, 3, 3, 3, 2, 2, 1][i], flat(ball(0.05, [0xd62f22, 0x9bd066, 0xfff3d9, 0xb8652a][i % 4], x, 0.08, z), 0.7))).flat(),
  ],
  dawet: () => [...glass(0x8a4a22, 0xfbf0e0), ...ring(5, 0.08, (x, z) => apung(ball(0.042, 0x6fb544, x, 0.41, z))), apung(box(0.09, 0.09, 0.09, 0xe4f4f6, 0.01, 0.44, 0))],
  gudeg: () => [
    nasi(0xfffaf0, 0.145, 0.15, -0.12, -0.08, 0),
    ...[1, 2, 3].flatMap((n) => suap(n, ball(0.045, 0xfffaf0, -0.12, 0.085, -0.08))),
    ...ring(6, 0.08, (x, z, i) => suap([2, 1, 1, 2, 3, 3][i], ball(0.065, i % 2 ? 0x8a4b22 : 0x6f3818, 0.11 + x, 0.1 + (i % 2) * 0.04, -0.03 + z))).flat(),
    ...suap(2, flat(ball(0.09, 0xc98a55, -0.05, 0.1, 0.15), 0.8), flat(ball(0.045, GOLD, -0.05, 0.165, 0.16), 0.4)),
    ...[0.08, 0.16].flatMap((x, i) => suap(i ? 1 : 3, ball(0.045, 0xe0632a, x, 0.08, 0.16))),
  ],
  // Paha kanan, paha kiri, lalu badannya. Tulang dan alas daunnya tersisa.
  ingkung: () => [
    ...ring(6, 0.22, (x, z) => flat(ball(0.08, LEAF, x, 0.06, z), 0.35)),
    ...[1, -1].flatMap((s, i) => [
      tilt(capsule(0.02, 0.15, IVORY, 0.17, 0.17, 0.1 * s), 0, 0, 1.2),
      ball(0.032, IVORY, 0.27, 0.21, 0.1 * s),
      ...suap(i + 1, tilt(capsule(0.06, 0.12, 0xb86f24, 0.15, 0.17, 0.1 * s), 0, 0, 1.2), flat(ball(0.07, 0xb86f24, -0.03, 0.2, 0.15 * s), 0.7)),
    ]),
    ...suap(2, flat(ball(0.13, 0xc9822f, 0.06, 0.17, 0), 0.95)),
    ...suap(3, flat(ball(0.155, 0xc9822f, -0.05, 0.17, 0), 0.9)),
  ],
  klepon: () =>
    [...ring(5, 0.14, (x, z, i) => [x, 0.11, z, [1, 2, 3, 3, 2][i], 0x6fb544]), [0, 0.21, 0, 1, 0x7cc24f]].flatMap(([x, y, z, n, color]) =>
      suap(n, ball(0.08, color, x, y, z), ...ring(4, 0.045, (dx, dz) => ball(0.017, 0xffffff, x + dx, y + 0.066, z + dz))),
    ),
}

const made = new Map() // id: { g, asli, bagian, minum }
const beling = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide })
// Sepiring makanan: anak pertama piringnya, anak kedua isinya, anak ketiga gelasnya bila minuman.
function dish(id) {
  if (!made.has(id)) {
    const minum = !!hidangan(id).minum
    const plate = new THREE.Group()
    plate.add(outlined(lathe([[0.001, 0], [0.2, 0], [0.33, 0.06], [0.34, 0.09], [0.2, 0.04], [0.001, 0.04]], IVORY)))
    plate.add(tilt(hoop(0.335, 0.014, GOLD, 0, 0.09, 0), Math.PI / 2, 0, 0))
    const parts = ISI[id]()
    const isi = merge(new THREE.Group().add(...parts))
    const asli = isi.children[0].geometry.attributes.position.array.slice()
    // Batas tiap potong di dalam bentuk gabungannya, supaya bisa digerakkan sendiri-sendiri.
    let n = 0
    const bagian = parts.map((m) => ({ ...m.userData, awal: n, akhir: (n += m.geometry.attributes.position.count * 3) }))
    // Titik tengah tiap suapan.
    const tengah = Array.from({ length: SUAPAN + 1 }, (_, s) => {
      const milik = parts.filter((m) => m.userData.suap === s)
      return milik.reduce((a, m) => a.addScaledVector(m.position, 1 / milik.length), new THREE.Vector3())
    })
    const g = new THREE.Group()
    g.add(merge(plate), isi)
    if (minum) {
      const gelas = merge(new THREE.Group().add(tilt(hoop(0.172, 0.012, IVORY, 0, 0.48, 0), Math.PI / 2, 0, 0)))
      g.add(gelas.add(mesh(new THREE.CylinderGeometry(0.172, 0.125, 0.45, 18, 1, true), beling, 0, 0.26, 0)))
    }
    g.traverse((o) => (o.castShadow = false))
    g.userData.id = id
    made.set(id, { g, asli, bagian, tengah, minum })
  }
  return made.get(id).g.clone()
}

export function sepiring(id) {
  const item = dish(id)
  const isi = item.children[1].children[0]
  isi.geometry = isi.geometry.clone() // isinya akan berubah
  isi.frustumCulled = false // suapannya keluar dari piring
  item.scale.setScalar(0.95)
  return item
}
export function singkirkan(item) {
  item.removeFromParent()
  item.children[1].children[0].geometry.dispose()
}

// Isi piring setelah `sudah` suapan, ditambah suapan yang sedang jalan: k = sudah terambil berapa (0-1),
// tangan = letak tangan yang membawanya (satuan piring), null bila sudah masuk mulut. miring = kemiringan gelas ke arah mulut.
export function susut(item, sudah, k = 0, tangan = null, miring = 0) {
  const { asli, bagian, tengah } = made.get(item.userData.id)
  const { position } = item.children[1].children[0].geometry.attributes
  const p = position.array
  const habis = Math.min(1, (sudah + k) / SUAPAN)
  const PUNCAK = 0.4
  const tinggi = campur(PUNCAK, 0.05, habis) // permukaan minuman
  // Permukaannya tetap mendatar walau gelasnya miring, jadi isinya mengalir ke bibir gelas.
  const muka = (z) => Math.min(0.47, Math.max(0.045, tinggi - z * Math.tan(miring)))
  for (const { awal, akhir, sifat, atas, suap: n, ...b } of bagian) {
    if ((n && (n <= sudah || (n === sudah + 1 && k && !tangan))) || (sifat && sifat !== 'gunduk' && habis > 0.99)) {
      p.fill(0, awal, akhir)
      continue
    }
    const dibawa = n === sudah + 1 && k
    const pusat = tengah[n ?? 0]
    for (let i = awal; i < akhir; i += 3) {
      let [x, y, z] = [asli[i], asli[i + 1], asli[i + 2]]
      if (dibawa) {
        // Potongannya berkumpul di ujung jari.
        x = campur(x, tangan.x + (x - pusat.x) * 0.55, k)
        y = campur(y, tangan.y + (y - pusat.y) * 0.55, k)
        z = campur(z, tangan.z + (z - pusat.z) * 0.55, k)
      } else if (sifat === 'cair') {
        // Lapisan atas mengikuti dinding gelas saat turun melewati batas lapisan bawah, dan selalu sedikit di atasnya.
        const batas = muka(z) - (atas ? 0 : 0.006)
        y = atas && y > PUNCAK - 0.01 ? batas : Math.min(y, batas)
        const muat = Math.min(1, (0.1 + y * 0.137) / (atas ? 0.12 + asli[i + 1] * 0.085 : 1))
        if (atas) [x, z] = [x * muat, z * muat]
      }
      else if (sifat === 'apung') {
        const sempit = 1 - habis * 0.3 // gelasnya menyempit ke bawah
        x *= sempit
        y = Math.max(0.05, y - PUNCAK + muka(z))
        z *= sempit
      } else if (sifat === 'gunduk' && habis) {
        // Puncaknya membulat, lalu gundukannya makin landai dan sempit.
        const u = Math.min(1, Math.hypot(x - b.x, z - b.z) / b.r)
        const lebar = habis < 0.67 ? 1 - habis * 0.3 : Math.max(0, 1 - habis) * 2.42
        x = b.x + (x - b.x) * lebar
        z = b.z + (z - b.z) * lebar
        y = 0.04 + b.h * campur(LANDAI(u), 1 - u, b.lancip * Math.max(0, 1 - habis * 2.5)) * (1 - habis)
      }
      p[i] = x
      p[i + 1] = y
      p[i + 2] = z
    }
  }
  position.needsUpdate = true
}

export const lamaSuap = (item) => (made.get(item.userData.id).minum ? 2.4 : 1.7)
export const TELAN = 0.55 // saat suapan masuk mulut, dalam bagian dari lamaSuap
const jari = new THREE.Vector3()
const antara = (t, a, b) => halus(Math.min(1, Math.max(0, (t - a) / (b - a))))
// Memegang piring, dan bila t > 0 menyuap: tangan kanan mengambil, membawa ke mulut, lalu mengunyah.
// Minuman: tangan kanan mengambil gelas dari piring, memiringkannya ke mulut, lalu menaruhnya kembali. Dipanggil setelah walk().
export function memegang(person, item, t, left) {
  const { arms, head } = person.userData
  const { minum } = made.get(item.userData.id)
  const sudah = SUAPAN - left
  const kunyah = t > TELAN ? Math.sin((t - TELAN) * 34) * (1 - antara(t, 0.85, 1)) : 0
  item.position.set(0, 0.92, 0.68)
  item.rotation.set(0, 0, 0)
  arms.forEach((arm, i) => arm.rotation.set(-1.25, 0, i ? 0.12 : -0.12))
  if (minum) {
    const angkat = antara(t, 0.13, 0.34) * (1 - antara(t, 0.72, 0.89))
    const minumnya = antara(t, 0.3, 0.42) * (1 - antara(t, 0.68, 0.78))
    const teguk = antara(t, 0.4, 0.7)
    const miring = minumnya * (0.6 + (0.35 * (sudah + teguk)) / SUAPAN) // makin kosong makin miring
    const [s, c] = [Math.sin(miring), Math.cos(miring)]
    // Bibir gelas (0, 0.48, -0.16) bertemu mulut, dalam satuan piring.
    const [y, z] = [angkat * (0.62 - 0.48 * c + 0.16 * s), angkat * (-0.13 + 0.48 * s + 0.16 * c)]
    for (const o of [item.children[1], item.children[2]]) {
      o.position.set(0, y, z)
      o.rotation.x = -miring
    }
    raih(person, -0.15, 0.92 + (y + 0.24 * c) * 0.95, 0.68 + (z - 0.24 * s) * 0.95, antara(t, 0, 0.12) * (1 - antara(t, 0.9, 1)))
    head.rotation.x -= minumnya * 0.2
    isi(item, sudah, t, teguk, null, miring)
    return
  }
  const ambil = antara(t, 0, 0.16)
  const naik = antara(t, 0.32, 0.52)
  const turun = antara(t, 0.6, 0.8)
  const k = ambil * (1 - turun)
  const x = campur(-0.16, -0.03, naik)
  const y = campur(1.04, 1.47, naik)
  const z = campur(0.62, 0.7, naik)
  if (k) raih(person, x, y, z, k)
  head.rotation.x += naik * (1 - turun) * 0.2 + kunyah * 0.05
  isi(item, sudah, t, antara(t, 0.14, 0.34), t < TELAN ? jari.set(x, y - 0.79, z - 0.64).divideScalar(0.95) : null)
}
// Tanpa suapan yang berjalan, isinya cukup dihitung sekali.
function isi(item, sudah, t, k, tangan, miring) {
  const { userData } = item
  if (!t && userData.sudah === sudah) return
  userData.sudah = t ? null : sudah
  susut(item, sudah, k, tangan, miring)
}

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
export function jamuan(scene, { fx, reduced, colliders, sound, bin, onHold, onLaid, hadap, capai }) {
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
  // Suapan yang terpotong dibatalkan: isi piringnya kembali ke suapan terakhir.
  const rapi = () => {
    memegang(owner, held.item, 0, held.left)
    return held
  }
  const lepaskan = () => {
    held.item.removeFromParent()
    held = null
    bite = 0
  }
  const drop = () => {
    if (held) singkirkan(held.item)
    held = null
    bite = 0
  }
  const api = {
    // Tanpa isi: orangnya pergi, jadi piringnya ikut dilepas.
    carry(player) {
      owner = player
      if (!player) return held && (drop(), tell())
      if (held) owner.userData.rig.add(held.item)
    },
    hold(id, left = SUAPAN) {
      drop()
      if (id) {
        const item = sepiring(id)
        susut(item, SUAPAN - left)
        held = { id, left, item }
        owner.userData.rig.add(item)
        owner.rotation.y = hadap() // menghadap kamera, supaya bawaannya terlihat
        sound(3)
      }
      tell()
    },
    eat() {
      if (held && !bite) bite = lamaSuap(held.item)
    },
    put() {
      if (!held?.left) return
      const { id, left, item } = rapi()
      // Di sisi kiri layar, bebas dari tombol.
      const [s, c] = [Math.sin(hadap(true)), Math.cos(hadap(true))]
      const to = step(owner.position, -1.15 * c - 0.5 * s, 1.15 * s - 0.5 * c, colliders)
      lepaskan()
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
      singkirkan(found.item)
      api.hold(found.id, found.left)
    },
    toss() {
      if (!held?.left) return
      const { item } = rapi()
      const from = item.getWorldPosition(new THREE.Vector3())
      lepaskan()
      const turn = owner.rotation.y
      const near = Math.hypot(bin.x - from.x, bin.z - from.z) < 9
      item.position.copy(from)
      scene.add(item)
      flying.push({ item, from, to: near ? bin : new THREE.Vector3(from.x + Math.sin(turn) * 2.4, 0.1, from.z + Math.cos(turn) * 2.4), t: 0 })
      tell()
    },
    holding: () => !!held,
    sasaran: () => (close ? { p: close.item, y: 0.95 } : null),
    hide() {
      if (held) held.item.visible = false
    },
    // Dipanggil setelah gerak badan dihitung, supaya kedua tangan tetap memegang piring.
    update(dt, busy) {
      if (held) {
        held.item.visible = true
        if (bite) {
          const lama = lamaSuap(held.item)
          const before = 1 - bite / lama
          bite = Math.max(0, bite - dt)
          const t = 1 - bite / lama
          if (!busy) {
            const beda = owner.rotation.y - hadap()
            owner.rotation.y -= Math.atan2(Math.sin(beda), Math.cos(beda)) * Math.min(1, dt * 12)
          }
          if (before < TELAN && t >= TELAN) {
            held.left--
            crumbs(8)
            sound(held.left)
            if (held.left) tell()
          }
          // Selama satu suapan, isinya dihitung dari keadaan sebelum suapan itu.
          memegang(owner, held.item, t, t < TELAN ? held.left : held.left + 1)
          if (!bite) {
            if (!held.left) drop()
            tell()
          }
        } else memegang(owner, held.item, 0, held.left)
      }
      for (const f of [...flying]) {
        f.t = Math.min(1, f.t + dt / (reduced ? 0.01 : 0.75))
        f.item.position.lerpVectors(f.from, f.to, f.t)
        f.item.position.y += Math.sin(f.t * Math.PI) * 1.6
        f.item.rotation.x = f.t * 7
        if (f.t < 1) continue
        flying.splice(flying.indexOf(f), 1)
        singkirkan(f.item)
        sound(0)
        if (!reduced) for (let i = 0; i < 8; i++) fx.emit(f.to, 0xf3ddb0, { up: 1.6, spread: 2.4, life: 0.5, grow: 2 })
      }
      let best = null
      for (const l of laid) {
        const d = capai(l.item.position)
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
