// Jalankan: node src/game/move.check.mjs
import assert from 'node:assert/strict'
import { step, langkah, rute, dorong, mundur, LIMIT } from './move.js'

assert.deepEqual(step({ x: 0, z: 0 }, 1, -1, []), { x: 1, z: -1 })
assert.equal(step({ x: 0, z: 0 }, 99, 0, []).x, LIMIT)
const out = step({ x: 0, z: 0 }, 0, -2, [{ x: 0, z: -2, r: 1 }]) // tepat di pusat benda
assert(Math.hypot(out.x, out.z + 2) >= 1.6 - 1e-9)
const slid = step({ x: 0.5, z: 0 }, 0, -1, [{ x: 0, z: -2, r: 1 }])
assert(slid.x > 0.5, 'meluncur ke samping')

// Berjalan mengikuti rute, seperti di dunia. Mengembalikan titik berhentinya.
const jalan = (a, b, benda) => {
  for (const t of rute(a, b, benda)) {
    for (let n = 0; n < 2000 && Math.hypot(t.x - a.x, t.z - a.z) > 0.05; n++) {
      const d = Math.hypot(t.x - a.x, t.z - a.z)
      const m = Math.min(d, 0.13)
      a = step(a, ((t.x - a.x) / d) * m, ((t.z - a.z) / d) * m, benda)
    }
  }
  return a
}
const jauh = (p, q) => Math.hypot(p.x - q.x, p.z - q.z)
const dinding = Array.from({ length: 13 }, (_, i) => ({ x: i - 6, z: 0, r: 0.6 }))
assert.equal(rute({ x: 0, z: 5 }, { x: 3, z: 9 }, dinding).length, 1, 'tidak terhalang: lurus')
assert(jauh(jalan({ x: 0, z: 5 }, { x: 0, z: -5 }, dinding), { x: 0, z: -5 }) < 0.1, 'memutari dinding')
assert(jauh(jalan({ x: 0, z: 1.2 }, { x: 0, z: -3 }, dinding), { x: 0, z: -3 }) < 0.1, 'mulai sambil menempel di dinding')
assert(jauh(jalan({ x: 0, z: 9 }, { x: 0, z: 0 }, [{ x: 0, z: 0, r: 2 }]), { x: 0, z: 0 }) < 3.3, 'tujuan di dalam benda: berhenti di tepinya')
assert(jauh(jalan({ x: 0, z: 0 }, { x: 0, z: -300 }, []), { x: 0, z: -LIMIT }) < 0.2, 'tujuan di luar pelataran: sampai tepinya')
const dorongTerus = (benda) => {
  let p = { x: 0, z: 5 }
  for (let i = 0; i < 90; i++) p = langkah(p, 0, -0.13, benda)
  return p
}
assert(dorongTerus([{ x: 0, z: 0, r: 0.5 }]).z < -3, 'tiang kecil disisihi')
assert(dorongTerus(dinding).z > 0.9 && Math.abs(dorongTerus(dinding).x) < 0.6, 'dinding lebar tetap menghentikan')
assert.deepEqual(dorong(3, 0, 56), { x: 0, y: 0 })
assert.equal(dorong(0, -40, 56).y, -1)
assert.equal(dorong(0, 0, 56).x, 0)
const papan = [{ x: 0, z: 4, r: 0.7 }]
assert.equal(mundur({ x: 0, z: 0 }, 0, 1, 6, papan), 3, 'kamera berhenti di depan papan')
assert.equal(mundur({ x: 0, z: 0 }, 0, -1, 6, papan), 6, 'papan di sisi lain tidak menghalangi')
assert.equal(mundur({ x: 3, z: 0 }, 0, 1, 6, papan), 6, 'papan di samping garis tidak menghalangi')
console.log('move OK')
