// Jalankan: node src/game/ucapan.check.mjs
import assert from 'node:assert/strict'
process.env.UCAPAN_DB = ':memory:'
const { GET, POST, jalankan } = await import('../../api/ucapan.js')
const kirim = async (isi) => {
  const r = await POST(new Request('http://x/api/ucapan', { method: 'POST', body: typeof isi === 'string' ? isi : JSON.stringify(isi) }))
  return [r.status, await r.json()]
}
assert.deepEqual(await (await GET()).json(), { daftar: [] })
const [status, { id, daftar }] = await kirim({ nama: ' Bapak  Budi ', isi: "Selamat!\n'); DROP TABLE ucapan; -- 👨‍👩‍👧" })
assert.equal(status, 201)
assert.deepEqual({ ...daftar[0] }, { id, nama: 'Bapak Budi', isi: "Selamat! '); DROP TABLE ucapan; -- 👨‍👩‍👧" })
assert.equal((await kirim({ nama: 'Bapak Budi', isi: daftar[0].isi }))[1].daftar.length, 1, 'kiriman ulang tidak dobel')
for (const salah of ['bukan json', {}, { nama: 'A', isi: ' ' }, { nama: 'A', isi: 'x'.repeat(241) }, { nama: 'A', isi: 'lihat https://a.b' }, { nama: 1, isi: {} }]) assert.equal((await kirim(salah))[0], 400)
await kirim({ nama: 'Ibu Ani', isi: 'Barakallah' })
assert.equal((await (await GET()).json()).daftar[0].nama, 'Ibu Ani', 'terbaru di atas')
for (let i = 0; i < 58; i++) await kirim({ nama: 'T', isi: `u${i}` })
assert.equal((await kirim({ nama: 'T', isi: 'lebih' }))[0], 429)

// Bentuk permintaan dan jawaban Turso, menurut docs.turso.tech/sdk/http/reference.
Object.assign(process.env, { TURSO_DATABASE_URL: 'libsql://a-b.turso.io', TURSO_AUTH_TOKEN: 'uji' })
let diminta
globalThis.fetch = async (url, o) => {
  diminta = [url, JSON.parse(o.body), o.headers.authorization]
  return Response.json({ results: [{ type: 'ok', response: { type: 'execute', result: { cols: [{ name: 'id' }, { name: 'nama' }], rows: [[{ type: 'integer', value: '7' }, { type: 'text', value: 'Budi' }]] } } }, { type: 'ok', response: { type: 'close' } }] })
}
assert.deepEqual(await jalankan([['SELECT ?', 'a']]), [[{ id: 7, nama: 'Budi' }]])
assert.deepEqual(diminta, ['https://a-b.turso.io/v2/pipeline', { requests: [{ type: 'execute', stmt: { sql: 'SELECT ?', args: [{ type: 'text', value: 'a' }] } }, { type: 'close' }] }, 'Bearer uji'])
globalThis.fetch = async () => Response.json({ results: [{ type: 'error', error: { message: 'x' } }] })
console.error = () => {}
assert.equal((await GET()).status, 503)
console.log('ucapan OK')
