// Ayam: berkeliaran, kabur sampai kehabisan napas, lalu bisa ditangkap, diangkat, dan dilempar. Mendaratnya selalu selamat.
import * as THREE from 'three'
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

export function createAyam(scene, { colliders, fx, reduced, sound, suara }) {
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
      owner.userData.rig.add(c.p)
      owner.rotation.y = 0 // menghadap kamera, supaya ayamnya terlihat
      sound(3)
      suara('kaget', 0, 0)
    },
    raise() {
      high = !high
      if (held) held.flap = 0.6
      sound(high ? 4 : 2)
    },
    toss: () => free(8, high ? 5.5 : 6.5),
    release: () => free(1.6, 1.2),
    // Dipanggil setelah gerak badan dihitung, supaya kedua tangan memegang ayamnya.
    hold(dt, t) {
      if (!held) return
      lift += ((high ? 1 : 0) - lift) * (reduced ? 1 : Math.min(1, dt * 9))
      const { p } = held
      p.position.set(0, 0.62 + lift * 1.75, 0.6 - lift * 0.6 + Math.sin(lift * Math.PI) * 0.35)
      p.rotation.set(0, (1 - lift) * 0.5, reduced ? 0 : Math.sin(t * 5) * 0.05)
      owner.userData.arms.forEach((arm, i) => arm.rotation.set(-1.15 - lift * 1.55, 0, (i ? 1 : -1) * (-0.12 + lift * 0.42)))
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
          if (d < best) {
            best = d
            near = c
          }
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
