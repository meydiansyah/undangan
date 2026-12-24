// Jalankan: node src/game/tata.check.mjs. Memastikan tidak ada benda yang bertabrakan atau berdiri di atas jalan.
import assert from 'node:assert/strict'
import { PLACES, ROADS, ROAD, PLAZA, MARAWA, TORCHES, PAYUNG, TREES, RACKS, GATES, PLANG, CHICKENS, HIDANGAN, SHOTS, volume } from './tata.js'

const boxes = [
  ...PLACES.filter((p) => p.box).map(({ id, x, z, box: [l, r, b, f] }) => ({ id, l: x + l, r: x + r, b: z + b, f: z + f })),
  ...GATES.map((x) => ({ id: `gapura ${x}`, l: x - 1.4, r: x + 1.4, b: 19.2, f: 20.8 })),
  { id: 'plang', l: PLANG - 1.4, r: PLANG + 1.4, b: 19.7, f: 20.3 },
  { id: 'rumah', l: -10.9, r: 10.9, b: -25, f: -16.6 },
]
const round = (id, r) => ([x, z]) => boxes.push({ id: `${id} ${x},${z}`, l: x - r, r: x + r, b: z - r, f: z + r })
MARAWA.forEach(round('marawa', 0.2))
TORCHES.forEach(round('obor', 0.2))
PAYUNG.forEach(round('payung', 0.9))
TREES.forEach(round('pohon', 1.5))
RACKS.forEach(round('pemusik', 0.95))
const roads = ROADS.map(([x1, z1, x2, z2], i) => {
  const along = z1 === z2
  const [dx, dz] = along ? [0, ROAD / 2] : [ROAD / 2, 0]
  return { id: `jalan ${i}`, l: Math.min(x1, x2) - dx, r: Math.max(x1, x2) + dx, b: Math.min(z1, z2) - dz, f: Math.max(z1, z2) + dz }
})
const hit = (a, b) => a.l < b.r && b.l < a.r && a.b < b.f && b.b < a.f
const bad = []
boxes.forEach((a, i) => {
  for (const b of [...boxes.slice(i + 1), ...roads]) if (hit(a, b) && !(a.id === 'penutup' && b.id === 'jalan 0')) bad.push(`${a.id} >< ${b.id}`)
  const near = Math.hypot(Math.max(a.l, Math.min(0, a.r)), Math.max(a.b, Math.min(0, a.f)))
  if (near < PLAZA) bad.push(`${a.id} di alun-alun`)
})
for (const [x, z] of CHICKENS) if (boxes.some((b) => hit(b, { l: x, r: x, b: z, f: z }))) bad.push(`ayam ${x},${z}`)
assert.deepEqual(bad, [])
for (const p of PLACES) assert(SHOTS[p.id], `kamera untuk ${p.id}`)
const menu = Object.values(HIDANGAN).flat().map((h) => h.id)
assert.equal(new Set(menu).size, 10, 'lima hidangan berbeda untuk tiap adat')
const keras = [0, 3, 6, 13, 25, 40].map(volume)
assert.deepEqual([keras[0], keras[1], keras.at(-1)], [90, 90, 8])
assert(keras.every((v, i) => !i || v <= keras[i - 1]), 'makin jauh makin pelan')
console.log('tata OK', keras.join(' '))
