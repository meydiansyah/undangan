// Buku ucapan tamu. GET: ucapan terbaru. POST {nama, isi}: simpan satu ucapan.
// Tersimpan di SQLite: Turso di Vercel (TURSO_DATABASE_URL, TURSO_AUTH_TOKEN), berkas data/ucapan.db di komputer sendiri.
export const MAKS = { nama: 60, isi: 240 }
const PER_MENIT = 60 // ponytail: batas bersama untuk semua tamu, ganti per tamu kalau ada yang iseng

const TABEL = 'CREATE TABLE IF NOT EXISTS ucapan (id INTEGER PRIMARY KEY, nama TEXT NOT NULL, isi TEXT NOT NULL, waktu TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)'
const DAFTAR = 'SELECT id, nama, isi FROM ucapan ORDER BY id DESC LIMIT 100'

let berkas
// Menjalankan [perintah, ...nilai] berurutan. Mengembalikan baris hasil tiap perintah.
export async function jalankan(perintah) {
  const url = process.env.TURSO_DATABASE_URL
  if (!url) {
    if (process.env.VERCEL) throw new Error('TURSO_DATABASE_URL belum diisi')
    if (!berkas) {
      const [{ DatabaseSync }, fs] = await Promise.all([import('node:sqlite'), import('node:fs')])
      const nama = process.env.UCAPAN_DB ?? 'data/ucapan.db'
      if (nama !== ':memory:') fs.mkdirSync('data', { recursive: true })
      berkas = new DatabaseSync(nama)
    }
    return perintah.map(([sql, ...nilai]) => berkas.prepare(sql).all(...nilai))
  }
  const r = await fetch(`${url.replace(/^(libsql|turso):/, 'https:')}/v2/pipeline`, {
    method: 'POST',
    headers: { authorization: `Bearer ${process.env.TURSO_AUTH_TOKEN}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      requests: [
        ...perintah.map(([sql, ...nilai]) => ({ type: 'execute', stmt: { sql, args: nilai.map((value) => ({ type: 'text', value })) } })),
        { type: 'close' },
      ],
    }),
    signal: AbortSignal.timeout(8000),
  })
  if (!r.ok) throw new Error(`Turso menjawab ${r.status}`)
  return (await r.json()).results.slice(0, perintah.length).map((h) => {
    if (h.type !== 'ok') throw new Error(h.error?.message ?? 'Perintah SQL gagal')
    const { cols, rows } = h.response.result
    return rows.map((baris) => Object.fromEntries(baris.map((sel, i) => [cols[i].name, sel.type === 'integer' ? +sel.value : sel.value])))
  })
}

const jawab = (status, isi) => Response.json(isi, { status, headers: { 'cache-control': 'no-store' } })
const gagal = (e) => {
  console.error('ucapan:', e)
  return jawab(503, { pesan: 'Buku ucapan sedang tidak bisa dibuka. Coba lagi sebentar lagi.' })
}
const rapikan = (teks) => (typeof teks === 'string' ? teks.replace(/[\s\p{Cc}\p{Cf}]+/gu, (s) => (/\u200d/.test(s) ? '\u200d' : ' ')).trim() : '')

export async function GET() {
  try {
    return jawab(200, { daftar: (await jalankan([[TABEL], [DAFTAR]]))[1] })
  } catch (e) {
    return gagal(e)
  }
}

export async function POST(request) {
  const kiriman = await request.json().catch(() => null)
  const nama = rapikan(kiriman?.nama)
  const isi = rapikan(kiriman?.isi)
  if (!nama || !isi) return jawab(400, { pesan: 'Isi nama dan ucapannya dulu.' })
  if (nama.length > MAKS.nama || isi.length > MAKS.isi) return jawab(400, { pesan: `Ucapan paling panjang ${MAKS.isi} huruf.` })
  if (/https?:|www\./i.test(nama + isi)) return jawab(400, { pesan: 'Ucapan tidak bisa berisi tautan.' })
  try {
    // Kiriman ulang yang sama (misalnya jaringan putus sebelum jawaban sampai) tidak dicatat dua kali.
    const [, , ada, daftar] = await jalankan([
      [TABEL],
      [
        `INSERT INTO ucapan (nama, isi) SELECT ?, ? WHERE NOT EXISTS (SELECT 1 FROM ucapan WHERE nama = ? AND isi = ?)
         AND (SELECT count(*) FROM ucapan WHERE waktu > datetime('now', '-1 minute')) < ${PER_MENIT}`,
        nama, isi, nama, isi,
      ],
      ['SELECT id FROM ucapan WHERE nama = ? AND isi = ?', nama, isi],
      [DAFTAR],
    ])
    if (!ada.length) return jawab(429, { pesan: 'Sedang banyak yang mengirim ucapan. Coba lagi satu menit lagi.' })
    return jawab(201, { id: ada[0].id, daftar })
  } catch (e) {
    return gagal(e)
  }
}
