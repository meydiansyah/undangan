// Jalankan: node src/game/rupa.check.mjs. Pilihan rupa, pose, dan partner.
import assert from 'node:assert/strict'
import { TOKOH, acak, dasar, mirip, sah, spesifikasi } from './rupa.js'
import { POSE } from './pose.js'
import { createPasangan } from './pasangan.js'

for (const t of TOKOH) {
  const awal = dasar(t.adat, t.rupa.jk)
  assert(mirip(awal, t))
  assert.deepEqual(sah(awal), awal, `${t.id} lolos pemeriksaan`)
}
// Ribuan rupa acak: semuanya sah, lengkap, dan hiasannya tidak bertumpuk dengan pakaiannya.
let benih = 7
const dadu = () => (benih = (benih * 16807) % 2147483647) / 2147483647
for (let n = 0; n < 4000; n++) {
  const r = acak(n % 2 ? 'pria' : 'wanita', dadu)
  assert.deepEqual(sah(r), r)
  const spec = spesifikasi(r)
  assert(spec.body && spec.jalan && spec.lebar && spec.tinggi && (spec.legs || spec.skirt), JSON.stringify(r))
  assert(!Object.values(spec).includes(undefined), JSON.stringify(r))
  assert(!(spec.hias.includes('kalung') && (spec.jas || spec.hijab)) && !(spec.hias.includes('anting') && !spec.telinga))
}
// Simpanan yang rusak tidak boleh merusak permainan.
assert.equal(sah(null), null)
assert.equal(sah({ jk: 'lain' }), null)
assert.equal(sah({ jk: 'constructor' }), null)
const rusak = sah({ jk: 'wanita', kepala: 'peci', warna: 'red;}', kumis: 'tebal', badan: 7, hias: 'kalung' })
assert.deepEqual(rusak, dasar('minang', 'wanita'))

// Tangan tiap pose masih dalam jangkauan lengan, dan yang berdua bertemu di tengah.
for (const p of POSE) (p.tangan ?? []).forEach((h, i) => h && assert(Math.hypot(h[0] - (i ? 0.31 : -0.31), h[1] - 1.12, h[2]) < 0.72, `${p.id}: lengan terlalu panjang`))
assert.equal(new Set(POSE.map((p) => p.id)).size, POSE.length)

// Partner mengikuti pemain mengitari dinding dan tetap dekat, tanpa melompat.
const dinding = Array.from({ length: 13 }, (_, i) => ({ x: i - 6, z: 0, r: 0.6 }))
const pasangan = createPasangan()
let at = { x: 0, z: 6 }
let me = { x: 1.2, z: 6 }
let terjauh = 0
for (const to of [{ x: 0, z: 2 }, { x: 8.5, z: 2 }, { x: 8.5, z: -3 }, { x: 0, z: -3 }, { x: 0, z: -9 }, { x: 0, z: -3 }]) {
  for (let n = 0; n < 400; n++) {
    const d = Math.hypot(to.x - at.x, to.z - at.z)
    const k = d && Math.min(1, 0.13 / d)
    at = { x: at.x + (to.x - at.x) * k, z: at.z + (to.z - at.z) * k }
    const lalu = me
    me = pasangan.ikut(me, at, Math.atan2(to.x - at.x, to.z - at.z), 1 / 60, dinding)
    assert(Math.hypot(me.x - lalu.x, me.z - lalu.z) < 0.25, 'partner tidak melompat')
    terjauh = Math.max(terjauh, Math.hypot(me.x - at.x, me.z - at.z))
  }
}
assert(terjauh < 4.5 && Math.hypot(me.x - at.x, me.z - at.z) < 2, `partner tertinggal ${terjauh.toFixed(1)}`)
console.log('rupa OK', terjauh.toFixed(1))
