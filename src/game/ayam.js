// Ayam: berkeliaran, kabur sampai kehabisan napas, lalu bisa ditangkap, diangkat, dan dilempar. Mendaratnya selalu selamat.
import * as THREE from 'three'
import { raih } from './people.js'
import { halus } from './tari.js'
import { ball, cyl, cone, merge } from './toon.js'
import { step } from './move.js'
import { CHICKENS } from './tata.js'

const NAPAS = 1.3 // detik berlari kencang sebelum lelah
const rnd = (a, b) => a + Math.random() * (b - a)
const turnTo = (obj, angle, k) => {
  obj.rotation.y += Math.atan2(Math.sin(angle - obj.rotation.y), Math.cos(angle - obj.rotation.y)) * Math.min(1, k)
}

function chicken(color) {
  const g = new THREE.Group()
  const body = ball(0.3, color, 0, 0.36, 0)
  body.scale.set(0.8, 0.85, 1.15)
  const beak = cone(0.05, 0.13, 0xf29a3f, 0, 0.66, 0.44, 8)
  beak.rotation.x = Math.PI / 2
  g.add(body, ball(0.16, color, 0, 0.66, 0.26), beak)
  for (const s of [-1, 1]) g.add(ball(0.028, 0x2a150e, 0.11 * s, 0.7, 0.36), cyl(0.02, 0.02, 0.2, 0xf29a3f, 0.09 * s, 0.1, 0, 6))
  for (let i = 0; i < 3; i++) {
    const comb = cone(0.045, 0.13, 0xd9303f, 0, 0.84 - Math.abs(i - 1) * 0.03, 0.18 + i * 0.07, 6)
    const tail = cone(0.07, 0.42, i % 2 ? 0x2f6f5a : 0x7a2f22, (i - 1) * 0.08, 0.6, -0.36, 8)
    tail.rotation.x = -0.7
    g.add(comb, tail)
  }
  const p = new THREE.Group()
  p.add(merge(g))
  const wings = [-1, 1].map((s) => {
    const pivot = new THREE.Group()
    pivot.position.set(0.2 * s, 0.48, -0.02)
    const feather = ball(0.2, color, 0.03 * s, -0.12, -0.04)
    feather.scale.set(0.3, 0.75, 1.1)
    feather.castShadow = false
    pivot.add(feather)
    p.add(pivot)
    return pivot
  })
  return { p, wings }
}

// Lama gerakan (detik): menangkap, saat ayam dilepas dalam ayunan, dan saat tangan turun lagi. RAIH = bagian menangkap yang dipakai membungkuk.
const AMBIL = 0.9
const RAIH = 0.42
const LEPAS = 0.32
const USAI = 0.7

export function createAyam(scene, { colliders, fx, reduced, sound, suara, hadap, onTangkap, capai }) {
  const colors = [0xd98a3f, 0xfff0dc, 0xc4643a, 0xfff0dc]
  const list = CHICKENS.map(([x, z], i) => {
    const c = { ...chicken(colors[i]), color: colors[i], goal: null, wait: rnd(0, 2), home: { x, z }, phase: 0, flap: 0, breath: NAPAS, fly: null, petok: rnd(0.5, 4) }
    c.p.position.set(x, 0, z)
    scene.add(c.p)
    return c
  })
  let owner = null
  let held = null
  let jago = 5 // detik sampai ayam pertama berkokok
  let high = false
  let near = null
  let lift = 0 // 0 dipeluk, 1 di atas kepala
  let ambil = 1 // jalannya menangkap: membungkuk meraih (sampai RAIH), lalu tegak membawa ayamnya (1)
  let lempar = 0 // detik sejak mulai mengayun; 0 = tidak sedang melempar
  let dekat = 0 // 1 bila dilihat dari mata pemain: ayamnya dipegang di depan pandangan
  const asal = new THREE.Vector3() // tempat ayam saat ditangkap
  const bungkuk = () => (!held || ambil >= 1 ? 0 : ambil < RAIH ? halus(ambil / RAIH) : 1 - halus((ambil - RAIH) / (1 - RAIH)))
  // Ancang-ancang ke belakang (1), lalu dorongan ke depan (-1.2) tepat sebelum dilepas.
  const ayunan = () => {
    const a = Math.min(1, lempar / LEPAS)
    return a < 0.65 ? halus(a / 0.65) : 1 - 2.2 * halus((a - 0.65) / 0.35)
  }
  // Kedua tangan menuju sisi kiri dan kanan sebuah titik, sejauh lengannya sampai.
  const pegang = (x, y, z, k) => {
    for (const i of [0, 1]) {
      const s = i ? 1 : -1
      const v = [x + s * 0.27 - s * 0.31, y - 1.12, z]
      const jauh = Math.min(1, 1.1 / Math.hypot(...v))
      raih(owner, s * 0.31 + v[0] * jauh, 1.12 + v[1] * jauh, v[2] * jauh, k, i)
    }
  }
  const feathers = (p, color, n) => {
    if (!reduced) for (let i = 0; i < n; i++) fx.emit(p, i % 3 ? color : 0xffffff, { up: 2.6, spread: 3.4, life: 1.1, gravity: 3, grow: 0, size: 0.6 })
  }
  // Lepas dari tangan dengan laju tertentu ke arah hadap pemain.
  const free = (ahead, up) => {
    if (!held) return
    const c = held
    held = null
    const turn = owner.rotation.y
    c.p.getWorldPosition(c.p.position)
    c.p.rotation.set(0, turn, 0)
    c.p.scale.setScalar(1)
    scene.add(c.p)
    c.fly = { x: Math.sin(turn) * ahead, y: up, z: Math.cos(turn) * ahead }
    feathers(c.p.position, c.color, up > 3 ? 10 : 3)
    sound(up > 3 ? 4 : 1)
    suara(up > 3 ? 'kaget' : 'petok', 0, 0)
  }
  return {
    list,
    state: () => (held ? (high ? 'angkat' : 'peluk') : near ? 'dekat' : null),
    holding: () => held?.p,
    sasaran: () => (held ? null : near?.p),
    carry(player) {
      owner = player
      if (held) owner.userData.rig.add(held.p)
    },
    take(c = near) {
      if (!c || held || c.fly) return
      held = c
      near = null
      high = false
      lift = 0
      c.flap = 0.9
      c.goal = null
      feathers(c.p.position.clone().setY(0.6), c.color, 8)
      asal.copy(c.p.position).setY(0)
      ambil = reduced ? 1 : 0
      lempar = 0
      onTangkap(asal)
      owner.userData.rig.add(c.p)
      if (reduced) owner.rotation.y = hadap()
      sound(3)
      suara('kaget', 0, 0)
    },
    raise() {
      high = !high
      if (held) held.flap = 0.6
      sound(high ? 4 : 2)
    },
    // Diayun dulu, dilepas di hold().
    toss() {
      if (!held || lempar) return
      if (reduced) return free(8, high ? 5.5 : 6.5)
      ambil = 1
      lempar = 0.001
    },
    // Untuk kamera mata: seberapa membungkuk, mengayun, memeluk, dan mengangkat, dan letak ayam yang sedang diraih.
    sikap: () => ({ bungkuk: bungkuk(), ayun: held && lempar ? ayunan() : 0, peluk: held && ambil >= RAIH ? 1 - lift : 0, lift: held ? lift : 0, asal }),
    release: () => free(1.6, 1.2),
    // Dipanggil setelah gerak badan dihitung, supaya kedua tangan memegang ayamnya.
    hold(dt, t, mata) {
      dekat += ((mata ? 1 : 0) - dekat) * Math.min(1, dt * 10)
      if (lempar && (lempar += dt) > USAI) lempar = 0
      if (!held) {
        // Tangan masih terulur sesaat setelah ayamnya terbang.
        if (lempar) pegang(0, 1.6, 0.95, 1 - halus((lempar - LEPAS) / (USAI - LEPAS)))
        return
      }
      const { rig, arms, legs } = owner.userData
      const { p } = held
      const campur = (a, b, k) => a + (b - a) * k
      ambil = Math.min(1, ambil + dt / AMBIL)
      lift += ((high ? 1 : 0) - lift) * (reduced ? 1 : Math.min(1, dt * 7))
      const ayun = lempar ? ayunan() : 0
      const y = campur(0.62 + lift * 1.75, 0.95 + lift * 0.4, dekat) - ayun * 0.22
      const z = campur(0.6 - lift * 0.6 + Math.sin(lift * Math.PI) * 0.35, 1.2 + lift * 0.1, dekat) - ayun * 0.25
      p.position.set(0, y, z)
      p.rotation.set(0, (1 - lift) * 0.5, reduced ? 0 : Math.sin(t * 5) * 0.05)
      arms.forEach((arm, i) => arm.rotation.set(-1.15 - lift * 1.55, 0, (i ? 1 : -1) * (-0.12 + lift * 0.42)))
      let k = dekat
      if (ambil < 1) {
        // Mendekat selangkah, membungkuk, dan meraih ayamnya di tanah, lalu tegak sambil membawanya.
        const dx = asal.x - owner.position.x
        const dz = asal.z - owner.position.z
        const d = Math.hypot(dx, dz)
        if (ambil < RAIH) {
          turnTo(owner, Math.atan2(dx, dz), dt * 14)
          if (d > 1) {
            const maju = ((d - 1) / d) * Math.min(1, dt * 10)
            const to = step(owner.position, dx * maju, dz * maju, colliders)
            owner.position.x = to.x
            owner.position.z = to.z
          }
        } else turnTo(owner, hadap(), dt * 9)
        const b = bungkuk() * (1 - dekat) // dari mata sendiri, kameranya yang merunduk
        rig.rotation.x += 0.5 * b
        legs.forEach((leg) => (leg.rotation.x -= 0.5 * b))
        owner.updateMatrixWorld(true)
        const angkat = halus(Math.max(0, (ambil - RAIH) / (1 - RAIH)))
        p.position.lerpVectors(rig.worldToLocal(asal.clone()), p.position, angkat)
        k = Math.max(k, 1 - angkat) * Math.min(1, ambil / RAIH + angkat)
      }
      if (lempar) k = Math.max(k, Math.min(1, lempar * 12))
      if (k > 0.01) pegang(p.position.x, p.position.y + 0.38, p.position.z - 0.08, k)
      if (lempar >= LEPAS) free(8, high ? 5.5 : 6.5)
    },
    update(dt, beat, at) {
      near = null
      let best = 2.2
      // Suaranya mengikuti jarak dan arah ke pemain. Yang pertama ayam jago.
      const bunyi = (c, jenis) => at && (c === held ? suara(jenis, 0, 0) : suara(jenis, Math.hypot(c.p.position.x - at.x, c.p.position.z - at.z), c.p.position.x - at.x))
      if ((jago -= dt) < 0) {
        jago = rnd(16, 30)
        list[0].flap = 1
        bunyi(list[0], 'kokok')
      }
      for (const c of list) {
        const { p } = c
        if ((c.petok -= dt) < 0) {
          c.petok = c === held ? rnd(2.5, 5) : rnd(4, 10)
          bunyi(c, 'petok')
        }
        c.flap = Math.max(0, c.flap - dt)
        const beatWing = c.fly || c.flap ? 0.9 + Math.sin(beat * 38) * 0.8 : 0
        c.wings.forEach((wing, i) => (wing.rotation.z = (i ? 1 : -1) * beatWing))
        if (c === held) continue
        if (c.fly) {
          const to = step(p.position, c.fly.x * dt, c.fly.z * dt, colliders)
          c.fly.y -= 10 * dt
          p.position.set(to.x, Math.max(0, p.position.y + c.fly.y * dt), to.z)
          p.rotation.x = -c.fly.y * 0.06
          if (!p.position.y) {
            c.fly = null
            p.rotation.x = 0
            c.breath = NAPAS
            c.wait = 0.4
            feathers(p.position.clone().setY(0.3), c.color, 5)
            sound(0)
          }
          continue
        }
        const d = at ? Math.hypot(at.x - p.position.x, at.z - p.position.z) : 99
        const raih = at ? capai(p.position) : 99
        if (raih < best) {
          best = raih
          near = c
        }
        let speed = 0
        let dx = 0
        let dz = 0
        if (d < 2.8) {
          // Kabur menjauhi pemain, makin lama makin lelah.
          dx = p.position.x - at.x
          dz = p.position.z - at.z
          c.breath = Math.max(0, c.breath - dt)
          speed = c.breath ? 5.5 : 2
          c.petok = Math.min(c.petok, 0.9) // ribut saat dikejar
          c.goal = null
        } else {
          c.breath = Math.min(NAPAS, c.breath + dt * 0.4)
          if (c.goal) {
            dx = c.goal.x - p.position.x
            dz = c.goal.z - p.position.z
            speed = 1.1
            if (Math.hypot(dx, dz) < 0.2 || (c.wait -= dt) < -6) c.goal = null
          } else if (!reduced && (c.wait -= dt) < 0) {
            c.goal = { x: c.home.x + rnd(-3, 3), z: c.home.z + rnd(-3, 3) }
            c.wait = rnd(1, 3)
          }
        }
        if (speed) {
          const len = Math.hypot(dx, dz) || 1
          const to = step(p.position, (dx / len) * speed * dt, (dz / len) * speed * dt, colliders)
          p.position.set(to.x, 0, to.z)
          turnTo(p, Math.atan2(dx, dz), dt * 10)
          c.phase += dt * speed * 4
          p.position.y = Math.abs(Math.sin(c.phase)) * (speed > 3 ? 0.28 : 0.06)
          p.rotation.x = 0
        } else {
          p.position.y = 0
          p.rotation.x = Math.max(0, Math.sin(beat * 2.4 + c.home.x)) * 0.5 // mematuk
        }
      }
    },
  }
}
