import assert from 'node:assert'
import { obrolan } from './obrolan.js'

const store = {}
globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => (store[k] = v) }
const lines = ['a', 'b', 'c', 'd', 'e', 'f']
for (let n = 0; n < 200; n++) {
  delete store['obrolan-uji']
  const first = obrolan('uji', lines)
  const said = [first(), first(), first()]
  const again = obrolan('uji', lines) // halaman dibuka ulang
  said.push(again(), again(), again())
  assert.equal(new Set(said).size, 6, 'tidak ada yang terulang sebelum habis')
  assert.notEqual(again(), said[5], 'putaran baru tidak mengulang kalimat terakhir')
}
store['obrolan-uji'] = '[99,"x",2]'
assert.equal(obrolan('uji', lines)(), 'c', 'simpanan rusak diabaikan')
console.log('obrolan OK')
