// Payung hias bertingkat: bisa dibawa berjalan, diputar, dikuncupkan, dan ditancapkan di tempat lain.
import * as THREE from 'three'
import { mesh, ball, cyl, cone, merge, flexible } from './toon.js'
import { step } from './move.js'
import { PAYUNG } from './tata.js'

const GOLD = 0xf2bb45
const RED = 0xb3262b
const IVORY = 0xfff3d9
const ATAS = 3.5 // tinggi tajuk

function model() {
  const p = new THREE.Group()
  const tajuk = new THREE.Group()
  tajuk.add(cone(1.25, 0.6, RED, 0, -0.3, 0, 16), cone(0.75, 0.45, GOLD, 0, 0.1, 0, 16), ball(0.12, RED, 0, 0.42, 0))
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2
    tajuk.add(flexible(mesh(new THREE.SphereGeometry(0.07, 6, 4), i % 2 ? GOLD : IVORY, Math.cos(a) * 1.22, -0.66, Math.sin(a) * 1.22), () => 0.1))
  }
  const top = merge(tajuk)
  top.position.y = ATAS
  p.add(merge(new THREE.Group().add(cyl(0.06, 0.07, 3.4, 0xc9974f, 0, 1.7, 0, 8))), top)
  return { p, top }
}

// bayang(): bayangan benda diam digambar ulang, dipanggil saat payung berpindah.
export function createPayung(scene, { colliders, fx, reduced, sound, bayang, capai }) {
  const list = PAYUNG.map(([x, z]) => {
    const c = { ...model(), rumah: { x, z }, solid: { x, z, r: 0.2 }, putar: 0, buka: 1, kembang: true }
    c.p.position.set(x, 0, z)
    scene.add(c.p)
    colliders.push(c.solid)
    return c
  })
  let owner = null
  let held = null
  let near = null
  const at = new THREE.Vector3()
  const shadow = (c, on) => {
    c.p.traverse((o) => (o.castShadow = on))
    bayang()
  }
  const plant = (x, z) => {
    const c = held
    held = null
    c.p.position.set(x, 0, z)
    c.p.rotation.set(0, 0, 0)
    c.p.scale.setScalar(1)
    scene.add(c.p)
    Object.assign(c.solid, { x, z, r: 0.2 })
    c.kembang = true
    shadow(c, true)
    sound(1)
  }
  const spin = (c = held) => {
    if (!c) return
    c.kembang = true
    c.putar = 11
    sound(4)
  }
  return {
    list,
    state: () => (held ? 'pegang' : near ? 'dekat' : null),
    holding: () => held?.p,
    sasaran: () => (held ? null : near?.p),
    // Payung yang terkembang menahan jatuhnya lompatan.
    melayang: () => !!held && held.kembang,
    carry(player) {
      owner = player
      if (held) owner.userData.rig.add(held.p)
    },
    take(c = near) {
      if (!c || held) return
      held = c
      near = null
      c.solid.r = -9 // tidak lagi menghalangi
      shadow(c, false)
      owner.userData.rig.add(c.p)
      sound(3)
    },
    spin,
    fold() {
      if (!held) return
      held.kembang = !held.kembang
      held.putar = 0
      sound(held.kembang ? 4 : 2)
    },
    // Ditancapkan di sisi tangan yang memegangnya, atau dikembalikan ke tempat asalnya.
    plant() {
      if (!held) return
      const { x, z } = step(owner.position, -Math.cos(owner.rotation.y) * 1.3, Math.sin(owner.rotation.y) * 1.3, colliders)
      plant(x, z)
    },
    home: () => held && plant(held.rumah.x, held.rumah.z),
    hold(dt, t) {
      if (!held) return
      held.p.position.set(-0.5, 0.12, 0.34)
      held.p.rotation.set(-0.06, 0, 0.1 + (reduced ? 0 : Math.sin(t * 2) * 0.03))
      owner.userData.arms[0].rotation.set(-1.35, 0, -0.12)
    },
    update(dt, player) {
      near = null
      let best = 2.3
      for (const c of list) {
        const d = player && c !== held ? capai(c.p.position) : 99
        if (d < best) {
          best = d
          near = c
        }
        c.buka += ((c.kembang ? 1 : 0) - c.buka) * (reduced ? 1 : Math.min(1, dt * 9))
        const lebar = 0.16 + 0.84 * c.buka
        c.top.scale.set(lebar, 1 + (1 - c.buka) * 1.1, lebar)
        if (c.putar < 0.05 || reduced) continue
        c.top.rotation.y += c.putar * dt
        c.putar *= Math.exp(-dt * 1.3)
        // Kelopak terlempar dari tepi tajuk.
        if (c.putar > 3 && Math.random() < dt * 30) {
          const a = Math.random() * Math.PI * 2
          c.p.getWorldPosition(at)
          fx.emit(new THREE.Vector3(at.x + Math.cos(a) * 1.2, at.y + 2.9, at.z + Math.sin(a) * 1.2), Math.random() < 0.5 ? 0xff9fb0 : 0xfff6e0, { up: 1.2, spread: 5, life: 1.3, gravity: 3, grow: 0, size: 0.8 })
        }
      }
    },
  }
}
