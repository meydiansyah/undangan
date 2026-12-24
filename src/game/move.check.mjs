// Jalankan: node src/game/move.check.mjs
import assert from 'node:assert/strict'
import { step, LIMIT } from './move.js'

assert.deepEqual(step({ x: 0, z: 0 }, 1, -1, []), { x: 1, z: -1 })
assert.equal(step({ x: 0, z: 0 }, 99, 0, []).x, LIMIT)
const out = step({ x: 0, z: 0 }, 0, -2, [{ x: 0, z: -2, r: 1 }]) // tepat di pusat benda
assert(Math.hypot(out.x, out.z + 2) >= 1.6 - 1e-9)
const slid = step({ x: 0.5, z: 0 }, 0, -1, [{ x: 0, z: -2, r: 1 }])
assert(slid.x > 0.5, 'meluncur ke samping')
console.log('move OK')
