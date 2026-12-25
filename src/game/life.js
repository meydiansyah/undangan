// Penghuni pelataran: tamu, penari, pemusik, ayam, kupu-kupu, bola rotan, dan melati yang bisa dikumpulkan.
import * as THREE from 'three'
import { mesh, box, cyl, cone, merge, khusus, nanti, coarse } from './toon.js'
import { makePerson, plate, flowerShape, sway, berjabat, LAMA_SALAMAN, menoleh, berucap } from './people.js'
import { createAyam } from './ayam.js'
import { createBola } from './bola.js'
import { createPayung } from './payung.js'
import { PANJANG, halus } from './tari.js'
import { step } from './move.js'
import { createKegiatan } from './kegiatan.js'
import { obrolan } from './obrolan.js'
import { MELATI, SPOTS, RACKS } from './tata.js'

const GOLD = 0xf6c453
const CREAM = 0xfff3d6
// Kecepatan ayunan tari (radian per detik).
const TEMPO = { minang: 4.3, jawa: 2 }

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

// Tari Piring membawa piring, tari Jawa memainkan selendang.
function properti(person, key) {
  return person.userData.arms.map((arm) => {
    const prop = new THREE.Group()
    const thing = key === 'minang' ? cyl(0.24, 0.15, 0.05, CREAM, 0, 0.13, 0, 20) : cone(0.13, 0.8, 0xe8566f, 0, -0.42, 0, 10)
    thing.castShadow = false
    prop.add(thing)
    prop.position.y = -0.47 // telapak tangan
    arm.add(prop)
    return prop
  })
}
// Piring tetap terbuka ke atas di telapak, selendang tetap menjuntai, apa pun sikap lengannya.
const seimbang = (props, w) =>
  props.forEach((prop, i) => {
    prop.quaternion.copy(prop.parent.quaternion).invert()
    prop.rotateX(Math.sin(w * 2 + i * Math.PI) * 0.22)
    prop.rotateZ(Math.cos(w + i * Math.PI) * 0.22)
  })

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
  let lama = 0 // detik mulutnya bergerak, menurut panjang kalimatnya
  return {
    say(text) {
      lama = Math.min(2.3, 0.4 + text.length * 0.06)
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
    // Terbukanya mulut yang sedang mengucapkannya, 0 sampai 1.
    mulut() {
      const t = 2.6 - left
      return left > 0 && t < lama ? 0.12 + 0.88 * Math.abs(Math.sin(t * 10) * Math.cos(t * 3.3)) : 0
    },
    // Yang jauh diperbesar supaya tulisannya tetap terbaca.
    follow(p, y, dt, at) {
      left -= dt
      sprite.visible = left > 0
      sprite.position.set(p.x, y, p.z)
      const k = Math.min(1, (2.6 - left) * 6, Math.max(0.01, left * 6))
      const far = at ? Math.min(2.3, Math.max(1, Math.hypot(p.x - at.x, p.z - at.z - 10.4) / 14)) : 1
      sprite.scale.set(2.9 * size * k * far, 0.85 * size * k * far, 1)
      if (!sprite.visible) return
      // Balon yang akan menindih balon lain naik ke atasnya. Yang lebih jauh tampak lebih tinggi, karena kameranya melihat dari atas.
      const layar = (o) => o.position.y - o.position.z * 0.42
      for (const o of scene.children) {
        if (o === sprite) break
        const [lebar, tinggi] = [(o.scale.x + sprite.scale.x) / 2, (o.scale.y + sprite.scale.y) / 2]
        if (o.visible && Math.abs(o.position.x - p.x) < lebar && Math.abs(layar(o) - layar(sprite)) < tinggi) sprite.position.y += tinggi - (layar(sprite) - layar(o))
      }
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

// Deretan talempong / bonang di atas rak kayu.
function gongs() {
  const g = new THREE.Group()
  g.add(box(1.7, 0.12, 0.6, 0x8a4a2b, 0, 0.62, 0), box(1.5, 0.5, 0.4, 0x6b3a1e, 0, 0.3, 0))
  for (let i = 0; i < 5; i++) {
    g.add(cyl(0.12, 0.155, 0.13, GOLD, (i - 2) * 0.32, 0.74, 0, 18), cyl(0.03, 0.05, 0.06, 0xffe49a, (i - 2) * 0.32, 0.83, 0, 10))
  }
  return merge(g)
}

export function createLife(scene, { colliders, markers, fx, reduced, guest, variants, sound, suara, bayang, onMelati, onCouple, onTimang, hadap, onTangkap, capai }) {
  const talks = new THREE.Group()
  const kata = new THREE.Group() // balon mempelai, tetap tampak saat pemain menyalami mereka
  scene.add(talks, kata)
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
  const dancers = []
  const seats = [[-4.8, -1.8], [-4.8, 1.8], [4.8, -1.8], [4.8, 1.8]]
  const rombongan = (key) =>
    seats.map(([x, z], i) => {
      const p = resident(stage[key], DANCE[key])
      p.position.set(x, 0, z)
      dancers.push({ p, key, i, greet: 0, spin: 0, props: properti(p, key), angle: Math.atan2(x, z), hadap: 0, sisi: x < 0 ? 1 : -1 })
      return p
    })
  const stage = { minang: nanti(() => rombongan('minang')), jawa: nanti(() => rombongan('jawa')) }
  scene.add(stage.minang, stage.jawa)
  variants.push(stage)
  const bodies = seats.map(([x, z]) => ({ x, z, r: 0.45 }))
  colliders.push(...bodies)
  let mineProps = null // piring atau selendang pemain saat menari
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
    return { p, goal: null, wait: rnd(0, 3), phase: i, amount: 0, quiet: 0, greet: 0, stuck: 0, talk: bubble(talks), line: i, size: spec.size ?? 0.92, kick: 0, jemput: 0, nomor: i, joined: false, ikut: 0, sisi: 1, menunggu: 0, jalur: [], tugas: null, k: 0 }
  })
  let introduced = false
  const hello = obrolan('sapa', [`Halo, ${guest}!`, `Senang bertemu, ${guest}!`, `${guest} sudah datang!`, `Apa kabar, ${guest}?`])
  const chat = Object.fromEntries(['tamu', 'penari', 'pemusik', 'bola', 'mempelai', 'jabat', 'baca', 'makan', 'gendang', 'ikutTari'].map((k) => [k, obrolan(k)]))
  const speak = (g) => {
    if (!introduced && guest.length <= 24) g.talk.say(hello())
    else g.talk.say(chat.tamu())
    introduced = true
    g.quiet = 9
  }
  let dilihat = { x: 0, z: 0 } // tempat pemain
  const kegiatan = createKegiatan(scene, {
    colliders, wander, free,
    adat: () => adat,
    bilang(g, soal) {
      if (g.quiet < 0 && Math.hypot(g.p.position.x - dilihat.x, g.p.position.z - dilihat.z) < 13) {
        g.talk.say(chat[soal]())
        g.quiet = 5
      }
    },
  })
  const coupleTalk = bubble(kata, 1.1)
  let coupleAt = { x: 0, y: 4.6 }
  const mine = bubble(talks)
  const other = bubble(talks) // penari, pemusik, dan ayam bergantian memakai yang ini
  let otherAt = null
  const remark = (p, text) => {
    otherAt = p
    other.say(text)
  }

  /* ayam dan kupu-kupu */
  const ayam = createAyam(scene, { colliders, fx, reduced, sound, suara, hadap, onTangkap, capai })
  const chickens = ayam.list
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

  const bola = createBola(scene, { colliders, fx, reduced, sound, onTimang, hadap, capai })
  const { rattan, under, roll } = bola
  const payung = createPayung(scene, { colliders, fx, reduced, sound, bayang, capai })
  const tangan = [ayam, bola, payung] // yang bisa dibawa pemain, satu saja
  const bawaan = () => tangan.map((o) => o.holding()).find(Boolean)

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
    p.add(bloom)
    p.position.set(Math.sin(a) * r, 0, Math.cos(a) * r)
    return { p, bloom, taken: false }
  })
  // Kedua belas melati digambar sekaligus.
  const kuntum = merge(new THREE.Group().add(mesh(petal, 0xfffaf0, 0, 0, 0), mesh(heart, GOLD, 0, 0, -0.02))).children[0]
  const cahaya = new THREE.CircleGeometry(0.5, 24).rotateX(-Math.PI / 2).translate(0, 0.06, 0)
  const kebun = [[kuntum.geometry, khusus('ulang', kuntum.material)], [cahaya, halo]].map(([geo, material]) => {
    const inst = new THREE.InstancedMesh(geo, material, MELATI)
    inst.frustumCulled = false
    scene.add(inst)
    return inst
  })
  let picked = 0
  let w = 0 // fase tari
  const later = [] // balasan salam yang menyusul satu per satu
  const soon = (wait, run) => later.push({ wait, run })
  const hearts = (p, y = 2.4) => {
    if (!reduced) for (let i = 0; i < 9; i++) fx.emit(p.clone().setY(y), i % 2 ? 0xff8fa3 : GOLD, { up: 3, spread: 3, life: 0.9, gravity: 4, grow: 0, size: 0.8 })
  }
  /* bersalaman: berhadapan, berjabat tangan, lalu tangan ke dada */
  let jabat = null // { g, t }
  let kawan = false // ada tamu dalam jangkauan salaman
  const terdekat = () => guests.reduce((a, b) => (capai(b.p.position) < capai(a.p.position) ? b : a))
  const shake = (g) => {
    jabat = { g, t: 0 }
    Object.assign(g, { greet: 0, menunggu: 0, quiet: 9 })
    g.talk.say(introduced || guest.length > 18 ? chat.jabat() : `Salam kenal, ${guest}!`)
    introduced = true
    sound(1)
    soon(1.9, () => {
      if (jabat?.g !== g) return
      hearts(g.p.position)
      sound(4)
    })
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
    kata,
    kebun,
    ayam,
    bola,
    payung,
    bawaan,
    carry: (player) => tangan.forEach((o) => o.carry(player)),
    hold: (dt, t, mata) => tangan.forEach((o) => o.hold(dt, t, mata)), // mata = dilihat dari mata pemain sendiri
    // Mengosongkan tangan: ayam dan bola turun di sini, payung kembali ke tempatnya.
    lepas() {
      if (ayam.holding()) ayam.release()
      if (bola.holding()) bola.put()
      payung.home()
    },
    // Bola dioper ke tamu terdekat, dan tamunya menjemput bila bolanya meleset.
    oper(player) {
      if (!bola.holding()) return
      const g = terdekat(player)
      kegiatan.batal(g)
      Object.assign(g, { jemput: 6, menunggu: 0, greet: 0, quiet: 5, kick: 0 })
      bola.pass(g.p.position)
    },
    // Ucapan salah satu mempelai, di atas kepalanya.
    couple(x, text) {
      coupleAt = { x, y: 4.2 }
      coupleTalk.say(text)
      soon(2.7, () => (coupleAt = { x: 0, y: 4.6 }))
    },
    hearts,
    // Bersalaman dengan tamu terdekat. false bila tidak ada yang cukup dekat.
    shake(player) {
      if (!kawan) return false
      shake(terdekat(player))
      return true
    },
    canShake: () => kawan,
    // Benda yang sekarang bisa diambil dan tinggi penandanya, urutannya sama dengan tombolnya.
    sasaran() {
      const daftar = [[ayam, 1.35], ...(tangan.some((o) => o.holding()) ? [] : [[bola, 1.3], [payung, 1.9]])]
      for (const [o, y] of daftar) if (o.sasaran()) return { p: o.sasaran(), y }
      return null
    },
    // Tangan pemain saat bersalaman, dihitung setelah gerak badannya.
    handshake(player) {
      if (jabat) berjabat(player, Math.min(2.2, player.position.distanceTo(jabat.g.p.position)), jabat.t)
    },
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
    // Ketukan pada orang, ayam, atau bola. Mengembalikan yang kena; yang punya `reach` bisa langsung diapa-apakan lewat `then` bila pemain sedekat itu.
    // Yang lebih jauh dari `batas` tertutup papan.
    poke(ray, batas) {
      const spin = (d) => () => {
        d.spin = 1
        remark(d.p, chat.penari())
        hearts(d.p.position)
        sound(4)
      }
      const targets = [
        ...guests.map((g) => ({ p: g.p, y: 1.2, r: 0.7, reach: 1.9, then: () => shake(g), run: () => { g.greet = 1.2; g.menunggu = 3; speak(g); hop(g.p); sound(g.line++ % 5) } })),
        ...dancers.filter((d) => d.key === adat).map((d) => ({ p: d.p, y: 1.2, r: 0.7, run: spin(d) })),
        ...players.map((p) => ({ p, y: 1, r: 0.8, run: () => { remark(p, chat.pemusik()); [0, 2, 3, 4].forEach((n, i) => soon(i * 0.14, () => sound(n))) } })),
        ...chickens.filter((c) => c.p !== ayam.holding()).map((c) => ({ p: c.p, y: 0.5, r: 0.7, reach: 1.8, then: () => ayam.take(c), run: () => { c.flap = 0.7; remark(c.p, 'Petok, petok!') } })),
        { p: { position: new THREE.Vector3(0, 0, -13.9) }, y: 2, r: 1.8, reach: 4.4, then: onCouple, run: () => { coupleTalk.say(chat.mempelai()); hearts(new THREE.Vector3(0, 0, -13.4), 3.4); sound(5) } },
        ...(bola.holding() ? [] : [{ p: rattan, y: 0, r: 0.6, reach: 1.7, then: bola.take, run: () => { roll.y = 4; sound(0) } }]),
        ...payung.list.filter((c) => c.p !== payung.holding()).flatMap((c) => [3.1, 1.4].map((y) => ({ p: c.p, y, r: y > 2 ? 1.1 : 0.5, reach: 1.6, then: () => payung.take(c), run: () => payung.spin(c) }))),
      ]
      const at = new THREE.Vector3()
      let best = null
      for (const target of targets) {
        at.copy(target.p.position)
        at.y += target.y
        if (ray.distanceSqToPoint(at) > target.r ** 2) continue
        const d = at.distanceToSquared(ray.origin)
        if (d < batas ** 2 && (!best || d < best.d)) best = { d, ...target }
      }
      best?.run()
      return best
    },
    // Satu nada pada talempong atau bonang.
    strike(i) {
      const at = new THREE.Vector3(RACKS[1][0] + (i - 2) * 0.32, 0.95, RACKS[1][1])
      if (!reduced) for (let k = 0; k < 6; k++) fx.emit(at, k % 2 ? GOLD : CREAM, { up: 3, spread: 1.6, life: 0.5, gravity: 5, grow: 0, size: 0.6 })
      sound(i)
    },
    // Sembunyikan yang menghalangi kamera saat mendekat ke sebuah tempat.
    clear(view) {
      const all = [...guests.map((g) => g.p), ...dancers.map((d) => d.p), ...chickens.map((c) => c.p), rattan, ...payung.list.map((c) => c.p)]
      for (const p of all) p.visible = p === bawaan() || !view || Math.abs(p.position.x - view.x) > view.w || p.position.z < view.z - 0.5 || p.position.z > view.z + view.far
      under.visible = rattan.visible && !bola.holding()
      talks.visible = !view
      kata.visible = !view || !!view.kata
    },
    // Orang yang berdiri tepat di depan lensa tidak digambar, supaya pemain tetap terlihat.
    // Begitu juga yang berdiri di antara lensa dan pemain.
    minggir(lensa, r, at) {
      const jauh = Math.hypot(at.x - lensa.x, at.z - lensa.z) || 1
      for (const { p } of [...guests, ...dancers]) {
        const [dx, dz] = [p.position.x - lensa.x, p.position.z - lensa.z]
        const maju = (dx * (at.x - lensa.x) + dz * (at.z - lensa.z)) / jauh
        const samping = Math.sqrt(Math.max(0, dx * dx + dz * dz - maju * maju))
        p.visible = Math.hypot(dx, dz) > r && !(maju > 0 && maju < jauh - 1 && samping < 1)
      }
    },
    step: () => w,
    // Mulut pemain (partnernya ikut), dan mulut mempelai di x: keduanya bila mereka menjawab bersama.
    mulutku: () => mine.mulut(),
    mulutMempelai: (x) => (coupleAt.x * x >= 0 ? coupleTalk.mulut() : 0),
    // Letak tamu yang paling dekat dari sebuah titik, dalam jarak r.
    terdekat(x, z, r) {
      let best = null
      for (const { p } of guests) {
        const d = Math.hypot(p.position.x - x, p.position.z - z)
        if (d < r) [best, r] = [p.position, d]
      }
      return best
    },
    // Pemain ikut membawa piring atau selendang selama menari.
    equip(player, k) {
      if (mineProps && (k < 0.3 || mineProps.key !== adat || mineProps.player !== player)) {
        mineProps.props.forEach((o) => o.removeFromParent())
        mineProps = null
      }
      if (k < 0.3) return
      mineProps ??= { player, key: adat, props: properti(player, adat) }
      seimbang(mineProps.props, w)
    },
    update(dt, t, player, { dancing, pace, lead, renggang }) { // renggang = jarak terdekat tamu ke pemain
      const at = player?.position
      if (at) dilihat = at
      for (let i = later.length; i--; ) if ((later[i].wait -= dt) < 0) later.splice(i, 1)[0].run()
      if (!reduced) w += dt * TEMPO[adat]
      if (at) {
        mine.follow(at, 3.2 + at.y, dt)
        berucap(player, mine.mulut())
      }
      if (otherAt === ayam.holding()) otherAt = null
      if (otherAt) other.follow(otherAt.position, otherAt.position.y + (chickens.some((c) => c.p === otherAt) ? 1.5 : 2.9), dt, at)
      else other.follow({ x: 0, z: 0 }, -9, 9)
      const away = (p) => (at ? Math.hypot(at.x - p.position.x, at.z - p.position.z) : 99)

      if (jabat && ((jabat.t += dt) > LAMA_SALAMAN || (jabat.t > 0.3 && pace > 1) || dancing)) jabat = null
      kawan = !!at && !jabat && !dancing && Math.min(...guests.map((g) => capai(g.p.position))) < (kawan ? 2.9 : 2.4)
      for (const g of guests) {
        const { p } = g
        const d = away(p)
        const salaman = jabat?.g === g
        const { x: x0, z: z0 } = p.position
        g.menunggu -= dt
        g.quiet -= dt
        g.greet -= dt
        g.kick -= dt
        g.jemput = bola.holding() ? 0 : g.jemput - dt
        if (g.jemput > 0) g.goal = { x: rattan.position.x, z: rattan.position.z }
        let speed = 0
        // Saat pemain menari, tamu di sekitar ikut menari.
        const join = dancing && d < (g.joined ? 13 : 11)
        if (join !== g.joined) {
          g.joined = join
          if (join) {
            kegiatan.batal(g)
            hop(p)
            g.sisi = p.position.x > at.x ? -1 : 1 // sisinya tetap selama satu tarian
          }
        }
        if (salaman) {
          // Berhadapan menyamping terhadap kamera, supaya jabat tangannya terlihat.
          const k = Math.min(1, dt * 7)
          const to = step(p.position, (at.x + (p.position.x < at.x ? -1.5 : 1.5) - p.position.x) * k, (at.z - p.position.z) * k, colliders)
          p.position.set(to.x, 0, to.z)
          turnTo(player, Math.atan2(p.position.x - at.x, p.position.z - at.z), dt * 10)
        } else if (d < (join ? Math.max(1.7, renggang) : renggang)) {
          // Menyingkir supaya tidak bertumpuk dengan pemain: makin dekat makin cepat, melebihi laju pemain.
          const push = (dt * (4 + Math.max(0, renggang - d) * 9)) / (d || 1)
          const to = step(p.position, (p.position.x - at.x) * push, (p.position.z - at.z) * push, colliders)
          p.position.set(to.x, 0, to.z)
        }
        // Tamu tidak bertumpuk satu sama lain.
        for (const o of guests) {
          const gx = p.position.x - o.p.position.x
          const gz = p.position.z - o.p.position.z
          const gap = Math.hypot(gx, gz)
          if (o === g || salaman || gap > 1.4) continue
          const push = (dt * 1.5) / (gap || 1)
          const to = step(p.position, (gx || 0.01) * push, gz * push, colliders)
          p.position.set(to.x, 0, to.z)
        }
        // Yang ikut menari berkumpul setengah lingkaran di belakang pemain, supaya tidak menghalangi kamera.
        if (join && !reduced) {
          const a = (guests.indexOf(g) - 2) * 0.7
          const dx = at.x + Math.sin(a) * 2.9 - p.position.x
          const dz = at.z - Math.cos(a) * 2.9 - p.position.z
          const len = Math.hypot(dx, dz)
          if (len > 0.05) {
            // Melambat saat tiba, jadi tidak bergetar di tempatnya.
            const laju = Math.min(3, len * 2.5)
            const to = step(p.position, (dx / len) * laju * dt, (dz / len) * laju * dt, colliders)
            if (Math.hypot(to.x - p.position.x, to.z - p.position.z) > dt) speed = laju
            p.position.set(to.x, 0, to.z)
          }
        }
        let aktif = false
        // Berhenti sebentar untuk menyapa, lalu melanjutkan kesibukannya.
        if (at && (join || salaman || g.menunggu > 0 || g.greet > 0 || (d < 2.5 && (g.quiet < 0 || g.quiet > 5.5)))) {
          turnTo(p, Math.atan2(at.x - p.position.x, at.z - p.position.z), dt * 7)
          if (g.quiet < 0 && !join && !salaman) {
            g.greet = 2
            speak(g)
          }
        } else if (g.goal) {
          const dx = g.goal.x - p.position.x
          const dz = g.goal.z - p.position.z
          const len = Math.hypot(dx, dz)
          speed = g.jemput > 0 ? 3.4 : 1.7
          const to = step(p.position, (dx / len) * speed * dt, (dz / len) * speed * dt, colliders)
          const moved = Math.hypot(to.x - p.position.x, to.z - p.position.z)
          g.stuck = moved < speed * dt * 0.4 ? g.stuck + dt : 0
          p.position.set(to.x, 0, to.z)
          turnTo(p, Math.atan2(dx, dz), dt * 6)
          if (len < 0.15 || g.stuck > 0.6) {
            if (g.tugas) kegiatan.tiba(g, len >= 0.15)
            else g.goal = null
          }
        } else if (g.tugas) {
          aktif = true
          if (g.kini.hadap !== undefined) turnTo(p, g.kini.hadap, dt * 6)
          kegiatan.kerja(g, dt)
        } else if (!reduced && (g.wait -= dt) < 0) kegiatan.mulai(g)
        const menari = join || (aktif && g.kini?.gaya === 'tari')
        g.ikut += ((menari ? 1 : 0) - g.ikut) * Math.min(1, dt * (menari ? 4 : 2.2))
        // Dorongan dari penari dan tamu lain diredam, supaya tidak ada yang melompat pindah.
        const pindah = Math.hypot(p.position.x - x0, p.position.z - z0)
        if (pindah > 5 * dt) p.position.lerpVectors({ x: x0, y: 0, z: z0 }, p.position, (5 * dt) / pindah)
        g.amount += ((speed ? 0.6 : 0) - g.amount) * Math.min(1, dt * 8)
        g.phase += (dt * speed * 2.6) / g.size
        const u = p.userData
        u.greet += ((g.greet > 0 ? 1 : 0) - u.greet) * Math.min(1, dt * 7)
        leapOf(u, dt)
        u.walk(g.phase, g.amount, t + g.line)
        u.lean = 0
        kegiatan.gaya(g, dt, w, aktif)
        // Tamu meniru gerak pemain atau para penari, menyusul satu per satu.
        if (g.ikut > 0.02) sway(p, (join ? lead : w) - g.nomor * 0.25, g.ikut, adat, g.sisi)
        // Yang sedang menyuap hanya melirik, supaya suapannya tetap sampai ke mulut.
        menoleh(p, join ? null : at, dt, 5, aktif && g.kini?.gaya === 'makan' ? 0.4 : 1.1)
        if (salaman) berjabat(p, d, jabat.t)
        g.talk.follow(p.position, 2.95 * g.size + 0.45, dt, at)
        berucap(p, g.talk.mulut())
      }
      coupleTalk.follow({ x: coupleAt.x, z: -13.7 }, coupleAt.y, dt, at)

      const beat = reduced ? 0 : t
      for (const d of dancers) {
        const { p, key, i } = d
        if (key !== adat) continue
        const u = p.userData
        d.greet -= dt
        d.spin = Math.max(0, d.spin - dt)
        u.greet += ((d.greet > 0 ? 1 : 0) - u.greet) * Math.min(1, dt * 6)
        // Keempat penari berpasangan cermin, dan lingkarannya melebar, menyempit, dan bergeser bersama.
        // Tiap dua gerak, seluruh lingkaran berputar seperempat. Saat pemain di alun-alun mereka tetap di sisi, supaya tidak menutupi kamera.
        const babak = w / (PANJANG * 2)
        const putar = at && Math.hypot(at.x, at.z) < 10 ? Math.sin(w * 0.125) * 0.25 : (Math.floor(babak) + halus(Math.max(0, (babak % 1) * 2 - 1))) * (Math.PI / 2)
        d.now ??= d.angle
        const gap = d.angle + putar - d.now
        const next = d.now + Math.max(-dt, Math.min(dt, Math.atan2(Math.sin(gap), Math.cos(gap)))) * 0.9
        const r = 4.9 + Math.cos(w * 0.25) * 0.8
        const goX = Math.sin(next) * r
        const goZ = Math.cos(next) * r
        if (!reduced && (!at || Math.hypot(goX - at.x, goZ - at.z) > renggang + 0.4)) {
          d.now = next
          // Mengejar tempatnya sedikit demi sedikit, jadi tidak melompat setelah jalannya terhalang pemain.
          const k = Math.min(1, dt * 5)
          p.position.x += (goX - p.position.x) * k
          p.position.z += (goZ - p.position.z) * k
          bodies[i].x = p.position.x
          bodies[i].z = p.position.z
        }
        u.walk(0, 0, t + i)
        sway(p, w - (i % 2) * 0.6, 1 - u.greet, key, d.sisi) // baris belakang menyusul setengah ketukan
        seimbang(d.props, w)
        const face = d.greet > 0 && at ? Math.atan2(at.x - p.position.x, at.z - p.position.z) : Math.sin(w * 0.25) * 0.4 - Math.max(-1, Math.min(1, p.position.x / 2)) * 0.35
        d.hadap += Math.atan2(Math.sin(face - d.hadap), Math.cos(face - d.hadap)) * Math.min(1, dt * 7)
        p.rotation.y = d.hadap + d.spin ** 2 * Math.PI * 2
        menoleh(p, d.spin || dancing ? null : at, dt, 4.5, 0.9)
        berucap(p, otherAt === p ? other.mulut() : 0)
      }
      players.forEach((p, i) => {
        p.userData.walk(0, 0, t + i)
        p.userData.arms.forEach((arm, k) => arm.rotation.set(-1.05 + Math.max(0, Math.sin(w * 2 + k * Math.PI + i)) * -0.45, 0, (k ? 1 : -1) * 0.12))
        menoleh(p, at, dt, 5, 0.9)
        berucap(p, otherAt === p ? other.mulut() : 0)
      })

      bola.update(dt, at, pace, guests, (g) => {
        g.kick = 1.2
        g.jemput = 0
        if (!g.tugas) g.goal = null
        g.greet = 0.8
        g.quiet = 5
        hop(g.p)
        g.talk.say(chat.bola())
        sound(3)
      })
      payung.update(dt, at)
      ayam.update(dt, beat, at)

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
        f.p.updateMatrixWorld()
        kebun[0].setMatrixAt(i, f.bloom.matrixWorld)
        kebun[1].setMatrixAt(i, f.p.matrixWorld)
        f.bloom.position.y = 0.85 + Math.sin(beat * 2 + i) * 0.12
        f.bloom.rotation.y = beat * 1.6 + i
        const d = away(f.p)
        if (d < 1.3) {
          f.taken = true
          for (const inst of kebun) inst.setMatrixAt(i, new THREE.Matrix4().makeScale(0, 0, 0))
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
      for (const inst of kebun) inst.instanceMatrix.needsUpdate = true
    },
  }
}
