// Jalankan: node src/game/tari.check.mjs. Memastikan gerak tari menyambung tanpa sentakan.
import assert from 'node:assert/strict'
import { tari, PANJANG } from './tari.js'

const full = PANJANG * 6
for (const gaya of ['minang', 'jawa']) {
  let last = tari(gaya, -full)
  for (let w = 0.01 - full; w < full * 2; w += 0.01) {
    const now = tari(gaya, w)
    assert.equal(now.pose.length, 16)
    now.pose.forEach((v, n) => {
      assert(Number.isFinite(v) && Math.abs(v) < 2.1, `${gaya} ${n} di ${w}`)
      assert(Math.abs(v - last.pose[n]) < 0.03, `${gaya} bagian ${n} tersentak di ${w.toFixed(2)}`)
    })
    // Putaran penuh sama dengan tidak berputar.
    const turn = now.spin - last.spin
    assert(Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))) < 0.03, `${gaya} putaran tersentak di ${w.toFixed(2)}`)
    last = now
  }
}
console.log('tari OK')
