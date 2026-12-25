// Bola rotan: ditendang dengan menabraknya, atau diambil lalu ditimang, ditendang, dan dioper. Tamu mengoper balik.
import * as THREE from 'three'
import { mesh, canvasTexture } from './toon.js'
import { step } from './move.js'
import { raih } from './people.js'

const BALL = 0.4
const KAKI = 0.5 // tinggi bola saat disentuh kaki
const PUNCAK = 2.1 // naiknya dari kaki

export function createBola(scene, { colliders, fx, reduced, sound, onTimang, hadap, capai }) {
  const weave = canvasTexture(256, 128, (g, w, h) => {
    g.fillStyle = '#7a4a22'
    g.fillRect(0, 0, w, h)
    g.lineWidth = 13
    for (let i = -h; i < w + h; i += 32) {
      g.strokeStyle = (i / 32) % 2 ? '#e8b765' : '#d49a48'
      for (const d of [-1, 1]) {
        g.beginPath()
        g.moveTo(i, 0)
        g.lineTo(i + d * h, h)
        g.stroke()
      }
    }
  })
  const rattan = mesh(new THREE.SphereGeometry(BALL, 18, 12), new THREE.MeshToonMaterial({ map: weave }), 0.9, BALL, 8.2) // di jalan utama, tidak tertutup bendera
  const under = mesh(new THREE.CircleGeometry(0.36, 16), new THREE.MeshBasicMaterial({ color: 0x2f4a1e, transparent: true, opacity: 0.3, depthWrite: false }))
  under.rotation.x = -Math.PI / 2
  rattan.castShadow = false
  scene.add(rattan, under)
  const roll = new THREE.Vector3()
  const axis = new THREE.Vector3()
  let owner = null
  let held = false
  let near = false
  let lepas = 0 // sesaat setelah dilepas, kaki pemain tidak menyentuhnya
  let tim = null // sedang ditimang: { y, v, n, telat }

  // Lepas dari tangan dengan laju ini.
  const free = (x, y, z) => {
    rattan.getWorldPosition(rattan.position)
    rattan.rotation.set(0, 0, 0)
    rattan.scale.setScalar(1)
    scene.add(rattan)
    under.visible = true
    roll.set(x, y, z)
    lepas = 0.6
    held = false
    tim = null
  }
  const ahead = (k, up) => {
    if (!held) return
    const turn = owner.rotation.y
    free(Math.sin(turn) * k, up, Math.cos(turn) * k)
  }
  // Bola melambung dari sini sampai ke titik itu.
  const oper = (to) => {
    const from = rattan.position
    const d = Math.max(0.1, Math.hypot(to.x - from.x, to.z - from.z))
    const push = Math.min(9, 3.5 + d * 0.7)
    roll.set(((to.x - from.x) / d) * push, 4.8, ((to.z - from.z) / d) * push)
  }
  const gravitasi = () => Math.min(16, 9 + tim.n * 0.35) // makin lama makin cepat

  return {
    rattan,
    under,
    roll,
    state: () => (held ? 'pegang' : near ? 'dekat' : null),
    sasaran: () => (near && !held ? rattan : null),
    count: () => tim?.n ?? 0,
    holding: () => (held ? rattan : undefined),
    carry(player) {
      owner = player
      if (held) owner.userData.rig.add(rattan)
    },
    take() {
      if (held) return
      held = true
      near = under.visible = false
      roll.set(0, 0, 0)
      rattan.rotation.set(0, 0, 0)
      owner.userData.rig.add(rattan)
      owner.rotation.y = hadap() // menghadap kamera
      sound(2)
    },
    // Menimang: disentuh lagi saat bolanya turun. Terlalu cepat berarti kakinya belum siap sebentar.
    timang() {
      if (!held) return
      if (!tim) tim = { y: 1, v: 0, n: 0, telat: 0 }
      else if (tim.telat > 0) return
      else if (tim.v > 0 || tim.y > 2.1) return void (tim.telat = 0.3)
      tim.n++
      tim.y = Math.max(tim.y, KAKI)
      tim.v = Math.sqrt(2 * gravitasi() * (KAKI + PUNCAK - tim.y))
      tim.kaki = 0.3
      sound(tim.n % 10)
      if (tim.n % 5 === 0 && !reduced) for (let i = 0; i < 12; i++) fx.emit(owner.position.clone().setY(2.6), i % 2 ? 0xf6c453 : 0xe8566f, { up: 3, spread: 4, life: 0.9, gravity: 5, grow: 0, size: 0.8 })
    },
    put: () => ahead(1.2, 0),
    kick() {
      ahead(9.5, 5.5)
      sound(0)
    },
    pass(to) {
      if (!held) return
      owner.rotation.y = Math.atan2(to.x - owner.position.x, to.z - owner.position.z)
      ahead(0, 0)
      oper(to)
      sound(3)
    },
    // Dipanggil setelah gerak badan dihitung.
    hold(dt, t, mata) {
      if (!held) return
      const { arms, legs } = owner.userData
      if (!tim) {
        rattan.position.set(0, 0.78, 0.6)
        arms.forEach((arm, i) => arm.rotation.set(-1.1, 0, (i ? 1 : -1) * -0.1))
        if (mata) {
          // Dari mata sendiri bolanya diangkat ke depan pandangan, dipegang kedua tangan.
          rattan.position.set(0, 1.12, 1.15)
          for (const i of [0, 1]) raih(owner, (i ? 1 : -1) * 0.38, 1.1, 0.95, 1, i)
        }
        return
      }
      tim.telat -= dt
      tim.kaki -= dt
      tim.v -= gravitasi() * dt
      tim.y += tim.v * dt
      rattan.position.set(0, tim.y, 0.72)
      rattan.rotation.x += dt * 5
      // Kaki bergantian terangkat menyambut bola, lengan menjaga imbang.
      legs[tim.n % 2].rotation.x = -1.15 * Math.sin((Math.max(0, tim.kaki) / 0.3) * Math.PI)
      arms.forEach((arm, i) => arm.rotation.set(-0.2, 0, (i ? 1 : -1) * (0.9 + Math.sin(t * 6) * 0.08)))
      if (tim.y > BALL) return
      const { n } = tim
      ahead(1, 1.5)
      onTimang(n)
    },
    // onKick(g): tamu g menyambut bola.
    update(dt, at, pace, guests, onKick) {
      near = false
      lepas -= dt
      if (held) return
      const p = rattan.position
      if (at) {
        const d = Math.hypot(at.x - p.x, at.z - p.z)
        near = capai(p) < 2.4 && p.y < 1 && Math.hypot(roll.x, roll.z) < 2.5
        if (d < BALL + 0.6 && p.y < 1.6 && lepas < 0) {
          const push = Math.max(4.5, pace * 1.55)
          roll.x = ((p.x - at.x) / (d || 1)) * push
          roll.z = ((p.z - at.z) / (d || 1)) * push
          if (p.y < BALL + 0.05) roll.y = pace > 4 ? 4.2 : 1.5
          sound(0)
        }
        for (const g of guests) {
          const gap = Math.hypot(g.p.position.x - p.x, g.p.position.z - p.z)
          if (g.kick > 0 || gap > 1.1 || p.y > 1.6 || (Math.hypot(roll.x, roll.z) < 0.8 && !(g.jemput > 0))) continue
          oper(at)
          onKick(g)
        }
      }
      const len = Math.hypot(roll.x, roll.z)
      if (len > 0.05) {
        const goX = p.x + roll.x * dt
        const goZ = p.z + roll.z * dt
        const to = step(p, roll.x * dt, roll.z * dt, colliders)
        const nx = to.x - goX
        const nz = to.z - goZ
        const n = Math.hypot(nx, nz)
        if (n > 1e-4) {
          // Memantul dari benda dan tepi pelataran.
          const into = (roll.x * nx + roll.z * nz) / n
          if (into < 0) {
            roll.x -= (1.7 * into * nx) / n
            roll.z -= (1.7 * into * nz) / n
          }
        }
        p.x = to.x
        p.z = to.z
        rattan.rotateOnWorldAxis(axis.set(roll.z / len, 0, -roll.x / len), (len * dt) / BALL)
        const slow = Math.exp(-dt * (p.y > BALL + 0.05 ? 0.25 : 1.1))
        roll.x *= slow
        roll.z *= slow
      }
      roll.y -= 17 * dt
      p.y += roll.y * dt
      if (p.y < BALL) {
        p.y = BALL
        roll.y = roll.y < -1.6 ? roll.y * -0.55 : 0
      }
      under.position.set(p.x, 0.06, p.z)
      under.scale.setScalar(1 / (1 + (p.y - BALL) * 0.5))
    },
  }
}
