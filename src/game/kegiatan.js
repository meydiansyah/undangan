// Kesibukan para tamu: membaca papan, mengambil lalu memakan hidangan, ikut menari, dan bermain gendang.
// Tiap kegiatan adalah urutan babak: { ke } berjalan ke suatu titik, { lama, gaya } berdiri di sana dan melakukannya.
import * as THREE from 'three'
import { cyl, hoop, box, merge } from './toon.js'
import { raih } from './people.js'
import { rute } from './move.js'
import { PLACES, HIDANGAN, GENDANG, SUAPAN } from './tata.js'
import { LETAK, TEMPAT_SAMPAH, LAMA_SUAP, sepiring, singkirkan, memegang } from './prasmanan.js'

const rnd = (a, b) => a + Math.random() * (b - a)
const pilih = (list) => list[Math.floor(Math.random() * list.length)]
const UTARA = Math.PI
const JEDA = LAMA_SUAP + 0.7 // dari satu suapan ke suapan berikutnya
// Letak pembaca di depan tiap papan, digeser ke kiri atau kanan dari tengahnya.
const PAPAN = { mempelai: [-1.3, 1.3], acara: [0], ayat: [0], kisah: [-2.2, 0, 2.2], galeri: [-4.4, -0.65, 1.3, 3, 4.9], lokasi: [0] }
const tempat = (id) => PLACES.find((p) => p.id === id)

function gendang() {
  const g = new THREE.Group()
  const badan = cyl(0.27, 0.27, 1, 0x8a4a2b, 0, 0.72, 0, 18)
  badan.rotation.z = Math.PI / 2
  g.add(badan)
  for (const s of [-1, 1]) {
    const kulit = cyl(0.25, 0.25, 0.03, 0xfff3d6, 0.505 * s, 0.72, 0, 18)
    kulit.rotation.z = Math.PI / 2
    g.add(kulit, box(0.08, 0.5, 0.5, 0x5a2f1a, 0.3 * s, 0.25, 0))
    for (const x of [0.48, 0.3]) {
      const gelang = hoop(0.275, 0.025, x > 0.4 ? 0xb3262b : 0xf2bb45, x * s, 0.72, 0)
      gelang.rotation.y = Math.PI / 2
      g.add(gelang)
    }
  }
  g.position.set(GENDANG[0], 0, GENDANG[1])
  return merge(g)
}

export function createKegiatan(scene, { colliders, wander, free, adat, bilang }) {
  const dipakai = new Set() // tempat yang sedang dipakai, supaya dua tamu tidak berebut
  scene.add(gendang())
  colliders.push({ x: GENDANG[0], z: GENDANG[1], r: 0.2 })

  const meja = tempat('prasmanan')
  const susun = {
    jalan: () => ({ fase: [{ ke: wander(15) }, { lama: rnd(0.8, 2.5) }] }),
    baca() {
      const id = pilih(Object.keys(PAPAN))
      const p = tempat(id)
      const x = p.x + pilih(PAPAN[id])
      return { kunci: `baca-${id}`, fase: [{ ke: { x, z: p.z + p.box[3] + 1.7 } }, { lama: rnd(6, 10), hadap: UTARA, gaya: 'baca', kata: 'baca' }] }
    },
    makan() {
      const i = Math.floor(Math.random() * LETAK.length)
      let ke = { x: meja.x - 3, z: 15.5 }
      for (let n = 0; n < 20; n++) {
        const coba = { x: meja.x + rnd(-6, 1), z: rnd(14.6, 17) }
        if (Math.hypot(coba.x, coba.z) < 22.5 && free(coba.x, coba.z, 0.8)) ke = coba
      }
      return {
        kunci: 'meja',
        fase: [
          { ke: { x: meja.x + LETAK[i][0], z: meja.z + 1.75 } },
          {
            lama: 1.2, hadap: UTARA, gaya: 'ambil',
            selesai(g) {
              dipakai.delete('meja') // yang berikutnya boleh mengambil
              g.piring = sepiring(HIDANGAN[adat()][i].id)
              g.p.userData.rig.add(g.piring)
            },
          },
          { ke },
          { lama: JEDA * SUAPAN, hadap: 0, gaya: 'makan', kata: 'makan', selesai: (g) => (g.sisa = 0) },
          { ke: { x: meja.x + TEMPAT_SAMPAH[0], z: meja.z + TEMPAT_SAMPAH[1] + 1.05 } },
          { lama: 0.6, hadap: UTARA, gaya: 'ambil', selesai: buangPiring },
        ],
      }
    },
    tari(g) {
      const a = (g.nomor / 5) * Math.PI * 2 + 0.3
      return { fase: [{ ke: { x: Math.sin(a) * 2.5, z: Math.cos(a) * 2.5 } }, { lama: rnd(12, 18), hadap: 0, gaya: 'tari', kata: 'ikutTari' }] }
    },
    musik: () => ({ kunci: 'gendang', fase: [{ ke: { x: GENDANG[0], z: GENDANG[1] - 0.84 } }, { lama: rnd(10, 15), hadap: 0, gaya: 'musik', kata: 'gendang' }] }),
  }
  const URUT = ['baca', 'makan', 'tari', 'musik', 'baca'] // kegiatan pertama tiap tamu, supaya pelataran langsung ramai
  const LAIN = ['baca', 'baca', 'makan', 'makan', 'tari', 'musik', 'jalan']

  function buangPiring(g) {
    if (g.piring) singkirkan(g.piring)
    g.piring = null
    g.sisa = SUAPAN
  }
  const berangkat = (g, ke) => {
    g.jalur = rute(g.p.position, ke, colliders)
    g.goal = g.jalur.shift() ?? null
    g.stuck = 0
  }
  function lanjut(g) {
    const f = (g.kini = g.tugas.fase.shift())
    if (!f) return batal(g)
    f.t = 0
    f.di = null
    if (f.ke) berangkat(g, f.ke)
  }
  function batal(g) {
    if (g.tugas?.kunci && !(g.tugas.kunci === 'meja' && g.piring)) dipakai.delete(g.tugas.kunci)
    buangPiring(g)
    g.tugas = g.kini = g.goal = null
    g.jalur = []
    g.wait = rnd(0.4, 1.6)
  }

  return {
    batal,
    mulai(g) {
      const nama = g.lalu ? pilih(LAIN.filter((n) => n !== g.lalu)) : URUT[g.nomor]
      let tugas = susun[nama](g)
      if (dipakai.has(tugas.kunci)) tugas = susun.jalan()
      else if (tugas.kunci) dipakai.add(tugas.kunci)
      Object.assign(g, { lalu: nama, tugas, sisa: SUAPAN, coba: 0 })
      lanjut(g)
    },
    // Tiba di satu titik jalur, atau tertahan di jalan.
    tiba(g, tertahan) {
      if (tertahan && g.kini?.ke && g.coba++ < 3) return berangkat(g, g.kini.ke)
      g.goal = g.jalur.shift() ?? null
      g.stuck = 0
      if (g.goal) return
      if (tertahan && !g.piring) batal(g)
      else lanjut(g)
    },
    // Satu langkah waktu di tempat. Yang terdorong dari tempatnya berjalan kembali dulu.
    kerja(g, dt) {
      const f = g.kini
      const { x, z } = g.p.position
      f.di ??= { x, z }
      if (Math.hypot(x - f.di.x, z - f.di.z) > 0.5 && g.coba++ < 6) {
        g.tugas.fase.unshift({ ...f, ke: undefined })
        const { t } = f
        g.kini = { ke: f.di }
        g.tugas.fase[0].sudah = t
        return berangkat(g, f.di)
      }
      if (f.sudah) [f.t, f.sudah] = [f.sudah, 0]
      f.t += dt
      if (f.kata && f.t > 2 && !f.bicara) f.bicara = bilang(g, f.kata) ?? true
      if (f.t < f.lama) return
      f.selesai?.(g)
      lanjut(g)
    },
    // Sikap badan menurut kesibukannya, dipanggil setelah walk(). aktif = sedang di tempat dan tidak disela.
    gaya(g, dt, w, aktif) {
      const { arms, head } = g.p.userData
      const f = g.kini
      const gaya = aktif && f?.gaya
      if (gaya && gaya !== g.gaya) [g.gaya, g.k] = [gaya, 0]
      g.k += ((gaya ? 1 : 0) - g.k) * Math.min(1, dt * 6)
      const t = f?.t ?? 0
      if (g.piring) {
        const makan = gaya === 'makan'
        const n = makan ? Math.min(SUAPAN - 1, Math.floor(t / JEDA)) : 0
        memegang(g.p, g.piring, makan ? Math.min(1, (t - n * JEDA) / LAMA_SUAP) : 0, makan ? SUAPAN - n : g.sisa)
        if (makan) g.sisa = SUAPAN - n - 1 // bila disela, suapan yang sedang jalan dianggap selesai
      }
      const { k } = g
      if (k < 0.02) return
      if (g.gaya === 'baca') {
        // Mata menyusuri baris, sesekali tangan ke dagu.
        head.rotation.y += Math.sin(t * 1.7) * 0.28 * k
        head.rotation.x += (-0.16 + Math.sin(t * 0.55) * 0.09) * k
        raih(g.p, -0.06, 1.24, 0.56, k * Math.min(1, Math.max(0, Math.sin(t * 0.8) * 3)))
      } else if (g.gaya === 'ambil') {
        raih(g.p, -0.05, 1.2, 0.72, k * Math.sin(Math.min(1, t / 1.2) * Math.PI))
        g.p.userData.rig.rotation.x += 0.14 * k
      } else if (g.gaya === 'musik') {
        arms.forEach((arm, i) => {
          const pukul = Math.max(0, Math.sin(w * 2 + i * Math.PI)) ** 2
          arm.rotation.x += (-0.95 - pukul * 0.6 - arm.rotation.x) * k
          arm.rotation.z += ((i ? 1 : -1) * 0.5 - arm.rotation.z) * k
        })
        g.p.userData.rig.rotation.z += Math.sin(w) * 0.05 * k
        head.rotation.x += Math.abs(Math.sin(w)) * 0.12 * k
      }
    },
  }
}
