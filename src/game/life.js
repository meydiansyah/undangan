// Penghuni pelataran: tamu, penari, pemusik, ayam, kupu-kupu, bola rotan, dan melati yang bisa dikumpulkan.
import * as THREE from 'three'
import { mesh, ball, box, cyl, cone, canvasTexture, merge, coarse } from './toon.js'
import { makePerson, plate, flowerShape, sway } from './people.js'
import { step } from './move.js'
import { obrolan } from './obrolan.js'
import { MELATI, SPOTS, RACKS, CHICKENS } from './tata.js'

const GOLD = 0xf6c453
const CREAM = 0xfff3d6
// Kecepatan ayunan tari (radian per detik).
const TEMPO = { minang: 3.1, jawa: 1.4 }

const GUESTS = [
  { body: '#2f6f8f', print: true, legs: 0x3a3440, sash: 0x2a4f66, hat: 'rambut' },
  { body: '#b86f32', print: true, skirt: '#7a4a24', batik: true, sash: CREAM, hat: 'kerudung', girl: true },
  { body: '#7d4a86', skirt: '#4f2b5a', sash: GOLD, hat: 'sanggul', girl: true },
  { body: '#3f7d4f', print: true, legs: 0x4a3326, sash: 0x4a3326, hat: 'blangkon' },
  { body: '#c23b4b', legs: 0x45302a, sash: GOLD, hat: 'destar', size: 0.7 },
]
const DANCE = {
  minang: { body: '#c21f30', skirt: '#7d1220', sash: GOLD, hat: 'tikuluak', girl: true },
  jawa: { body: '#2f8f6b', skirt: '#6b3f1f', batik: true, sash: GOLD, hat: 'sanggul', girl: true },
}

const rnd = (a, b) => a + Math.random() * (b - a)
const turnTo = (obj, angle, k) => {
  obj.rotation.y += Math.atan2(Math.sin(angle - obj.rotation.y), Math.cos(angle - obj.rotation.y)) * Math.min(1, k)
}

// Balon ucapan di atas kepala.
function bubble(scene, size = 1) { // scene: kelompok balon, supaya bisa disembunyikan sekaligus
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 150
  const map = new THREE.CanvasTexture(c)
  map.colorSpace = THREE.SRGBColorSpace
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map, depthTest: false, fog: false }))
  sprite.renderOrder = 5
  sprite.visible = false
  scene.add(sprite)
  let left = 0
  return {
    say(text) {
      const g = c.getContext('2d')
      g.clearRect(0, 0, 512, 150)
      g.fillStyle = '#fff3d9'
      g.strokeStyle = '#8a4a2b'
      g.lineWidth = 7
      g.beginPath()
      g.roundRect(6, 6, 500, 104, 34)
      g.moveTo(232, 109)
      g.lineTo(256, 142)
      g.lineTo(280, 109)
      g.fill()
      g.beginPath()
      g.roundRect(6, 6, 500, 104, 34)
      g.stroke()
      g.fillRect(234, 100, 44, 14)
      g.fillStyle = '#43120f'
      const font = (px) => `600 ${px}px "Jost Variable", system-ui, sans-serif`
      g.font = font(46)
      g.font = font(Math.min(46, (46 * 460) / g.measureText(text).width))
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillText(text, 256, 60, 470)
      map.needsUpdate = true
      left = 2.6
    },
    // Yang jauh diperbesar supaya tulisannya tetap terbaca.
    follow(p, y, dt, at) {
      left -= dt
      sprite.visible = left > 0
      sprite.position.set(p.x, y, p.z)
      const k = Math.min(1, (2.6 - left) * 6, Math.max(0.01, left * 6))
      const far = at ? Math.min(2.3, Math.max(1, Math.hypot(p.x - at.x, p.z - at.z - 10.4) / 14)) : 1
      sprite.scale.set(2.9 * size * k * far, 0.85 * size * k * far, 1)
    },
  }
}

// Tokoh pendukung: digambar sederhana supaya ringan.
function resident(scene, spec) {
  const p = coarse(() => makePerson({ ...spec, lite: true }))
  p.scale.setScalar(spec.size ?? 0.92)
  scene.add(p)
  return p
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
  return merge(g)
}

// Deretan talempong / bonang di atas rak kayu.
function gongs() {
  const g = new THREE.Group()
  g.add(box(1.7, 0.12, 0.6, 0x8a4a2b, 0, 0.62, 0), box(1.5, 0.5, 0.4, 0x6b3a1e, 0, 0.3, 0))
  for (let i = 0; i < 5; i++) {
    g.add(cyl(0.12, 0.155, 0.13, GOLD, (i - 2) * 0.32, 0.74, 0, 18), cyl(0.03, 0.05, 0.06, 0xffe49a, (i - 2) * 0.32, 0.83, 0, 10))
  }
  return merge(g)
}

export function createLife(scene, { colliders, markers, fx, reduced, guest, variants, sound, onMelati }) {
  const talks = new THREE.Group()
  scene.add(talks)
  const free = (x, z, gap) =>
    Math.hypot(x, z) < 23 &&
    colliders.every((c) => Math.hypot(c.x - x, c.z - z) > c.r + gap) &&
    markers.every((m) => Math.hypot(m.x - x, m.z - z) > 2.2)
  const wander = (radius) => {
    for (let i = 0; i < 30; i++) {
      const a = rnd(0, Math.PI * 2)
      const r = rnd(3, radius)
      const spot = { x: Math.sin(a) * r, z: Math.cos(a) * r }
      if (free(spot.x, spot.z, 1)) return spot
    }
    return { x: 0, z: 3 }
  }
  let adat = 'minang'

  /* penari di dua sisi alun-alun, pemusik di samping pelaminan */
  const stage = { minang: new THREE.Group(), jawa: new THREE.Group() }
  scene.add(stage.minang, stage.jawa)
  variants.push(stage)
  const dancers = []
  const seats = [[-4.8, -1.8], [-4.8, 1.8], [4.8, -1.8], [4.8, 1.8]]
  for (const key of ['minang', 'jawa']) {
    seats.forEach(([x, z], i) => {
      const p = resident(stage[key], DANCE[key])
      p.position.set(x, 0, z)
      for (const arm of p.userData.arms) {
        // Tari Piring membawa piring, tari Jawa memainkan selendang.
        const prop = key === 'minang' ? cyl(0.24, 0.15, 0.05, CREAM, 0, -0.62, 0, 20) : cone(0.13, 0.85, 0xe8566f, 0, -0.95, 0, 10)
        prop.castShadow = false
        arm.add(prop)
      }
      dancers.push({ p, key, i, greet: 0, spin: 0 })
    })
  }
  for (const [x, z] of seats) colliders.push({ x, z, r: 0.45 })
  const players = RACKS.map(([x, z], i) => {
    const p = resident(scene, { body: i ? '#8a5a2e' : '#33506e', print: true, legs: 0x3a2a22, sash: GOLD, hat: i ? 'blangkon' : 'destar' })
    p.position.set(x, -0.35, z - 0.75) // duduk di balik raknya
    const rack = gongs()
    rack.position.set(x, 0, z)
    scene.add(rack)
    colliders.push({ x, z: z - 0.3, r: 0.8 })
    return p
  })

  /* tamu yang berjalan-jalan */
  const guests = GUESTS.map((spec, i) => {
    const p = resident(scene, spec)
    const at = wander(14)
    p.position.set(at.x, 0, at.z)
    return { p, goal: null, wait: rnd(0, 3), phase: i, amount: 0, quiet: 0, greet: 0, stuck: 0, talk: bubble(talks), line: i, size: spec.size ?? 0.92, kick: 0, joined: false }
  })
  let introduced = false
  const hello = obrolan('sapa', [`Halo, ${guest}!`, `Senang bertemu, ${guest}!`, `${guest} sudah datang!`, `Apa kabar, ${guest}?`])
  const chat = Object.fromEntries(['tamu', 'penari', 'pemusik', 'bola', 'mempelai'].map((k) => [k, obrolan(k)]))
  const speak = (g) => {
    if (!introduced && guest.length <= 24) g.talk.say(hello())
    else g.talk.say(chat.tamu())
    introduced = true
    g.quiet = 9
  }
  const coupleTalk = bubble(talks, 1.1)
  const mine = bubble(talks)
  const other = bubble(talks) // penari, pemusik, dan ayam bergantian memakai yang ini
  let otherAt = null
  const remark = (p, text) => {
    otherAt = p
    other.say(text)
  }

  /* ayam dan kupu-kupu */
  const chickens = CHICKENS.map(([x, z], i) => {
    const c = [0xd98a3f, 0xfff0dc, 0xc4643a, 0xfff0dc][i]
    const p = chicken(c)
    p.position.set(x, 0, z)
    scene.add(p)
    return { p, goal: null, wait: rnd(0, 2), home: { x, z }, phase: 0, flap: 0 }
  })
  const wing = new THREE.CircleGeometry(0.17, 12)
  const flies = Array.from({ length: 7 }, (_, i) => {
    const p = new THREE.Group()
    const color = new THREE.MeshBasicMaterial({ color: [0xff9fb0, 0xffd257, 0xbfa0f5][i % 3], side: THREE.DoubleSide })
    const wings = [-1, 1].map((s) => {
      const pivot = new THREE.Group()
      const w = mesh(wing, color, 0.13 * s, 0, 0)
      w.rotation.x = -Math.PI / 2
      pivot.add(w)
      p.add(pivot)
      return pivot
    })
    scene.add(p)
    const a = (i / 7) * Math.PI * 2 + 0.4
    return { p, wings, x: Math.sin(a) * 13, z: Math.cos(a) * 13, seed: i * 1.7 }
  })

  /* bola rotan: ditendang dengan menabraknya, tamu mengoper balik */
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
  const BALL = 0.4
  const rattan = mesh(new THREE.SphereGeometry(BALL, 18, 12), new THREE.MeshToonMaterial({ map: weave }), 2.6, BALL, 6.4)
  const under = mesh(new THREE.CircleGeometry(0.36, 16), new THREE.MeshBasicMaterial({ color: 0x2f4a1e, transparent: true, opacity: 0.3, depthWrite: false }))
  under.rotation.x = -Math.PI / 2
  rattan.castShadow = false
  scene.add(rattan, under)
  const roll = new THREE.Vector3()
  const axis = new THREE.Vector3()

  /* melati */
  const petal = plate(flowerShape(5, 0.36), 0.05)
  const heart = plate(flowerShape(5, 0.13), 0.09)
  const halo = new THREE.MeshBasicMaterial({ color: 0xfff0b0, transparent: true, opacity: 0.55, depthWrite: false })
  const flowers = Array.from({ length: MELATI }, (_, i) => {
    const a = ((i + 0.5) / MELATI) * Math.PI * 2
    let r = i % 2 ? 11.5 : 18
    for (let n = 0; n < 24 && !free(Math.sin(a) * r, Math.cos(a) * r, 0.9); n++) r = 10 + ((r - 10 + 0.7) % 12)
    const p = new THREE.Group()
    const bloom = new THREE.Group()
    bloom.add(mesh(petal, 0xfffaf0, 0, 0, 0), mesh(heart, GOLD, 0, 0, -0.02))
    const ring = mesh(new THREE.CircleGeometry(0.5, 24), halo, 0, 0.06, 0)
    ring.rotation.x = -Math.PI / 2
    p.add(bloom, ring)
    p.position.set(Math.sin(a) * r, 0, Math.cos(a) * r)
    scene.add(p)
    return { p, bloom, taken: false }
  })
  let picked = 0
  let w = 0 // fase tari
  let party = 0
  const later = [] // balasan salam yang menyusul satu per satu
  const soon = (wait, run) => later.push({ wait, run })
  const hearts = (p, y = 2.4) => {
    if (!reduced) for (let i = 0; i < 9; i++) fx.emit(p.clone().setY(y), i % 2 ? 0xff8fa3 : GOLD, { up: 3, spread: 3, life: 0.9, gravity: 4, grow: 0, size: 0.8 })
  }
  const hop = (p) => (p.userData.hop = 0.5)
  const leapOf = (u, dt) => {
    u.hop = Math.max(0, (u.hop ?? 0) - dt)
    u.lift = Math.sin((u.hop / 0.5) * Math.PI) * 0.45
  }

  return {
    setAdat(id) {
      adat = id
    },
    talks,
    // Pemain memberi salam: semua tamu berhenti, menghadap, dan menjawab, dari yang terdekat.
    greet(player) {
      mine.say('Assalamu’alaikum!')
      const delay = (p) => 0.7 + p.position.distanceTo(player) * 0.07
      guests.forEach((g, i) =>
        soon(delay(g.p), () => {
          g.greet = 2.6
          g.quiet = 8
          g.talk.say('Wa’alaikumsalam!')
          sound(2 + i)
        }),
      )
      for (const d of dancers) if (d.key === adat) soon(delay(d.p), () => (d.greet = 2.4))
      soon(1.5, () => coupleTalk.say('Wa’alaikumsalam!'))
    },
    // Tamu terdekat menanggapi yang dilakukan pemain.
    comment(at, text) {
      const g = guests.reduce((a, b) => (b.p.position.distanceTo(at) < a.p.position.distanceTo(at) ? b : a))
      if (g.p.position.distanceTo(at) > 9) return
      g.quiet = 6
      g.talk.say(text)
    },
    // Ketukan pada orang, ayam, atau bola. Mengembalikan true bila ada yang kena.
    poke(ray) {
      const spin = (d) => () => {
        d.spin = 1
        remark(d.p, chat.penari())
        hearts(d.p.position)
        sound(4)
      }
      const targets = [
        ...guests.map((g) => ({ p: g.p, y: 1.2, r: 0.85, run: () => { g.greet = 2; speak(g); hop(g.p); hearts(g.p.position); sound(g.line++ % 5) } })),
        ...dancers.filter((d) => d.key === adat).map((d) => ({ p: d.p, y: 1.2, r: 0.85, run: spin(d) })),
        ...players.map((p) => ({ p, y: 1, r: 0.8, run: () => { remark(p, chat.pemusik()); [0, 2, 3, 4].forEach((n, i) => soon(i * 0.14, () => sound(n))) } })),
        ...chickens.map((c) => ({ p: c.p, y: 0.5, r: 0.55, run: () => { c.flap = 0.7; remark(c.p, 'Petok, petok!') } })),
        { p: { position: new THREE.Vector3(0, 0, -13.9) }, y: 2, r: 1.8, run: () => { coupleTalk.say(chat.mempelai()); hearts(new THREE.Vector3(0, 0, -13.4), 3.4); sound(5) } },
        { p: rattan, y: 0, r: 0.6, run: () => { roll.y = 6; sound(0) } },
      ]
      const at = new THREE.Vector3()
      let best = null
      for (const target of targets) {
        at.copy(target.p.position)
        at.y += target.y
        if (ray.distanceSqToPoint(at) > target.r ** 2) continue
        const d = at.distanceToSquared(ray.origin)
        if (!best || d < best.d) best = { d, run: target.run }
      }
      best?.run()
      return !!best
    },
    // Satu nada pada talempong atau bonang.
    strike(i) {
      const at = new THREE.Vector3(RACKS[1][0] + (i - 2) * 0.32, 0.95, RACKS[1][1])
      if (!reduced) for (let k = 0; k < 6; k++) fx.emit(at, k % 2 ? GOLD : CREAM, { up: 3, spread: 1.6, life: 0.5, gravity: 5, grow: 0, size: 0.6 })
      sound(i)
    },
    // Sembunyikan yang menghalangi kamera saat mendekat ke sebuah tempat.
    clear(view) {
      const all = [...guests.map((g) => g.p), ...chickens.map((c) => c.p), rattan, under]
      for (const p of all) p.visible = !view || Math.abs(p.position.x - view.x) > view.w || p.position.z < view.z - 0.5 || p.position.z > view.z + view.far
      talks.visible = !view
    },
    step: () => w,
    update(dt, t, player, { dancing, pace }) {
      const at = player?.position
      for (let i = later.length; i--; ) if ((later[i].wait -= dt) < 0) later.splice(i, 1)[0].run()
      if (!reduced) w += dt * TEMPO[adat]
      party += ((dancing ? 1 : 0) - party) * Math.min(1, dt * 4)
      if (at) mine.follow(at, 3.2 + at.y, dt)
      if (otherAt) other.follow(otherAt.position, otherAt.position.y + (chickens.some((c) => c.p === otherAt) ? 1.5 : 2.9), dt, at)
      const away = (p) => (at ? Math.hypot(at.x - p.position.x, at.z - p.position.z) : 99)

      for (const g of guests) {
        const { p } = g
        const d = away(p)
        g.quiet -= dt
        g.greet -= dt
        g.kick -= dt
        let speed = 0
        // Saat pemain menari, tamu di sekitar ikut menari.
        const join = dancing && d < 11
        if (d < 1.1) {
          // Menyingkir supaya tidak bertumpuk dengan pemain.
          const push = (dt * 4) / (d || 1)
          const to = step(p.position, (p.position.x - at.x) * push, (p.position.z - at.z) * push, colliders)
          p.position.set(to.x, 0, to.z)
        }
        // Berhenti sebentar untuk menyapa, lalu melanjutkan jalan.
        if (at && (join || g.greet > 0 || (d < 2.5 && (g.quiet < 0 || g.quiet > 5.5)))) {
          turnTo(p, Math.atan2(at.x - p.position.x, at.z - p.position.z), dt * 7)
          if (join !== g.joined) {
            g.joined = join
            if (join) hop(p)
          }
          if (g.quiet < 0 && !join) {
            g.greet = 2
            speak(g)
          }
        } else if (g.goal) {
          const dx = g.goal.x - p.position.x
          const dz = g.goal.z - p.position.z
          const len = Math.hypot(dx, dz)
          speed = 1.7
          const to = step(p.position, (dx / len) * speed * dt, (dz / len) * speed * dt, colliders)
          const moved = Math.hypot(to.x - p.position.x, to.z - p.position.z)
          g.stuck = moved < speed * dt * 0.4 ? g.stuck + dt : 0
          p.position.set(to.x, 0, to.z)
          turnTo(p, Math.atan2(dx, dz), dt * 6)
          if (len < 0.3 || g.stuck > 0.6) {
            g.goal = null
            g.wait = rnd(1, 4)
          }
        } else if (!reduced && (g.wait -= dt) < 0) g.goal = wander(15)
        g.amount += ((speed ? 0.6 : 0) - g.amount) * Math.min(1, dt * 8)
        if (!join) g.joined = false
        g.phase += (dt * speed * 2.6) / g.size
        const u = p.userData
        u.greet += ((g.greet > 0 ? 1 : 0) - u.greet) * Math.min(1, dt * 7)
        leapOf(u, dt)
        u.walk(g.phase, g.amount, t + g.line)
        u.lean = 0
        if (join) sway(p, w + g.line, party)
        g.talk.follow(p.position, 2.95 * g.size + 0.45, dt, at)
      }
      coupleTalk.follow({ x: 0, z: -13.7 }, 4.6, dt, at)

      const beat = reduced ? 0 : t
      for (const d of dancers) {
        const { p, key, i } = d
        if (key !== adat) continue
        const u = p.userData
        d.greet -= dt
        d.spin = Math.max(0, d.spin - dt)
        u.greet += ((d.greet > 0 ? 1 : 0) - u.greet) * Math.min(1, dt * 6)
        u.walk(w + (i % 2) * 0.5, 0.32 * (1 - u.greet), t + i)
        sway(p, w + (i % 2) * 0.5, 1 - u.greet)
        const face = Math.sin(w * 0.25) * (key === 'minang' ? 1.1 : 0.6) - Math.sign(p.position.x) * 0.35 + d.spin ** 2 * Math.PI * 2
        p.rotation.y = d.greet > 0 && at ? p.rotation.y : face
        if (d.greet > 0 && at) turnTo(p, Math.atan2(at.x - p.position.x, at.z - p.position.z), dt * 7)
      }
      players.forEach((p, i) => {
        p.userData.walk(0, 0, t + i)
        p.userData.arms.forEach((arm, k) => arm.rotation.set(-1.05 + Math.max(0, Math.sin(w * 2 + k * Math.PI + i)) * -0.45, 0, (k ? 1 : -1) * 0.12))
      })

      /* bola */
      {
        const p = rattan.position
        if (at) {
          const d = away(rattan)
          if (d < BALL + 0.6 && p.y < 1.6) {
            const push = Math.max(4.5, pace * 1.55)
            roll.x = ((p.x - at.x) / (d || 1)) * push
            roll.z = ((p.z - at.z) / (d || 1)) * push
            if (p.y < BALL + 0.05) roll.y = pace > 4 ? 4.2 : 1.5
            sound(0)
          }
          for (const g of guests) {
            const near = Math.hypot(g.p.position.x - p.x, g.p.position.z - p.z)
            if (g.kick > 0 || near > 1.1 || p.y > 1.6 || Math.hypot(roll.x, roll.z) < 0.8) continue
            const d2 = Math.max(0.1, away(rattan))
            const push = Math.min(9, 3.5 + d2 * 0.7)
            roll.set(((at.x - p.x) / d2) * push, 4.8, ((at.z - p.z) / d2) * push)
            g.kick = 1.2
            g.greet = 0.8
            g.quiet = 5
            hop(g.p)
            g.talk.say(chat.bola())
            sound(3)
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
      }

      for (const c of chickens) {
        const { p } = c
        const d = away(p)
        let speed = 0
        let dx = 0
        let dz = 0
        if (d < 2.8) {
          // Kabur menjauhi pemain.
          dx = p.position.x - at.x
          dz = p.position.z - at.z
          speed = 5.5
          c.goal = null
        } else if (c.goal) {
          dx = c.goal.x - p.position.x
          dz = c.goal.z - p.position.z
          speed = 1.1
          if (Math.hypot(dx, dz) < 0.2 || (c.wait -= dt) < -6) c.goal = null
        } else if (!reduced && (c.wait -= dt) < 0) {
          c.goal = { x: c.home.x + rnd(-3, 3), z: c.home.z + rnd(-3, 3) }
          c.wait = rnd(1, 3)
        }
        if (speed) {
          const len = Math.hypot(dx, dz) || 1
          const to = step(p.position, (dx / len) * speed * dt, (dz / len) * speed * dt, colliders)
          p.position.set(to.x, 0, to.z)
          turnTo(p, Math.atan2(dx, dz), dt * 10)
          c.phase += dt * speed * 4
          p.position.y = Math.abs(Math.sin(c.phase)) * (speed > 2 ? 0.28 : 0.06)
          p.rotation.x = 0
        } else {
          p.position.y = 0
          p.rotation.x = Math.max(0, Math.sin(beat * 2.4 + c.home.x)) * 0.5 // mematuk
        }
        c.flap = Math.max(0, c.flap - dt)
        p.position.y += Math.sin((c.flap / 0.7) * Math.PI) * 0.9
      }

      flies.forEach(({ p, wings, x, z, seed }) => {
        const s = beat * 0.5 + seed
        p.position.set(x + Math.sin(s) * 2.4, 1.3 + Math.sin(s * 2.3) * 0.45, z + Math.cos(s * 1.3) * 2.4)
        p.rotation.y = s
        const flap = Math.sin(beat * 16 + seed) * 0.9
        wings[0].rotation.z = -flap
        wings[1].rotation.z = flap
      })

      flowers.forEach((f, i) => {
        if (f.taken) return
        f.bloom.position.y = 0.85 + Math.sin(beat * 2 + i) * 0.12
        f.bloom.rotation.y = beat * 1.6 + i
        const d = away(f.p)
        if (d < 1.3) {
          f.taken = true
          f.p.visible = false
          picked++
          for (let k = 0; k < 14; k++) fx.emit(f.p.position.clone().setY(1), k % 2 ? 0xfff6e0 : GOLD, { up: 4, spread: 4, life: 0.8, gravity: 7, grow: 0, size: 0.8 })
          sound(picked - 1)
          onMelati(picked)
        } else if (d < 2.6) {
          // Tertarik ke arah pemain.
          f.p.position.x += (at.x - f.p.position.x) * dt * 4
          f.p.position.z += (at.z - f.p.position.z) * dt * 4
        }
      })
    },
  }
}
