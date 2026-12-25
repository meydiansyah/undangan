// Pilihan rupa karakter. Tanpa three.js: hanya data, dan terjemahannya menjadi bahan untuk makePerson().
const GOLD = 0xf6c453

export const WARNA = [
  ['#b92b30', 'Merah'], ['#7a1c22', 'Marun'], ['#d84a6e', 'Merah muda'], ['#d2622a', 'Jingga'], ['#d98a2b', 'Kunyit'],
  ['#f7e4c0', 'Gading'], ['#fffaf0', 'Putih'], ['#8fb58a', 'Hijau muda'], ['#2f7f68', 'Hijau'], ['#2a8c95', 'Toska'],
  ['#7fb3d9', 'Biru muda'], ['#2c5a8c', 'Biru'], ['#6b4a8c', 'Ungu'], ['#6b3f1f', 'Sogan'], ['#7d7a80', 'Abu-abu'], ['#2b2026', 'Hitam'],
]
export const KULIT = [
  ['#fde4cd', 'Sangat terang'], ['#fbd9bb', 'Terang'], ['#f5c39a', 'Kuning langsat'], ['#dfa277', 'Sawo muda'],
  ['#c98f62', 'Madu'], ['#b97a50', 'Sawo matang'], ['#8a5636', 'Gelap'], ['#6a3f28', 'Sangat gelap'],
]
export const RAMBUT = [['#3a2119', 'Hitam'], ['#5a3320', 'Cokelat tua'], ['#7a4526', 'Cokelat'], ['#a8683a', 'Cokelat muda'], ['#8a2f24', 'Merah bata'], ['#b9b1ab', 'Beruban']]
export const BIBIR = [['#b4493c', 'Alami'], ['#c01f2e', 'Merah'], ['#d8607a', 'Merah muda'], ['#7d1f2c', 'Marun'], ['#9a5a44', 'Cokelat']]

// Tutup kepala: `kain` = nama bagian yang warnanya bisa dipilih, `rambut` = rambutnya terlihat, `telinga` = telinganya terbuka.
export const KEPALA = {
  pria: [
    { id: 'rambut', name: 'Pendek', rambut: true, telinga: true },
    { id: 'cepak', name: 'Cepak', rambut: true, telinga: true },
    { id: 'belah', name: 'Belah pinggir', rambut: true, telinga: true },
    { id: 'ikal', name: 'Ikal', rambut: true, telinga: true },
    { id: 'gondrong', name: 'Gondrong', rambut: true },
    { id: 'botak', name: 'Botak', telinga: true },
    { id: 'peci', name: 'Peci', kain: 'Peci', rambut: true, telinga: true },
    { id: 'destar', name: 'Destar', kain: 'Destar', rambut: true, telinga: true },
    { id: 'blangkon', name: 'Blangkon', kain: 'Blangkon', rambut: true, telinga: true },
  ],
  wanita: [
    { id: 'panjang', name: 'Terurai', kain: 'Bando', rambut: true },
    { id: 'bob', name: 'Bob', rambut: true },
    { id: 'kuncir', name: 'Kuncir', kain: 'Pita', rambut: true, telinga: true },
    { id: 'kepang', name: 'Kepang', kain: 'Pita', rambut: true, telinga: true },
    { id: 'sanggul', name: 'Sanggul', rambut: true, telinga: true },
    { id: 'kerudung', name: 'Kerudung', kain: 'Kerudung' },
    { id: 'pasmina', name: 'Pasmina', kain: 'Pasmina' },
    { id: 'tikuluak', name: 'Tikuluak', kain: 'Tikuluak' },
  ],
}

const gelap = (hex, k = 0.6) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('')
export const CORAK = [
  { id: 'polos', name: 'Polos' }, { id: 'songket', name: 'Songket' }, { id: 'kawung', name: 'Kawung' },
  { id: 'parang', name: 'Parang' }, { id: 'lurik', name: 'Lurik' }, { id: 'bunga', name: 'Bunga' },
]
// `penuh`: sekaligus menutupi kaki, jadi bawahannya tidak dipilih.
export const BAJU = {
  pria: [
    { id: 'kurung', name: 'Kurung', buat: () => ({ sash: GOLD }) },
    { id: 'beskap', name: 'Beskap', buat: () => ({ sash: GOLD, depan: 'beskap' }) },
    { id: 'koko', name: 'Koko', buat: (w) => ({ depan: 'koko', kerah: gelap(w, 0.75) }) },
    { id: 'kemeja', name: 'Kemeja', buat: (w) => ({ depan: 'kemeja', kerah: gelap(w, 0.8), pendek: true }) },
    { id: 'jas', name: 'Jas', buat: (w) => ({ jas: gelap(w, 0.75) }) },
  ],
  wanita: [
    { id: 'kurung', name: 'Kurung', buat: () => ({ sash: GOLD }) },
    { id: 'kebaya', name: 'Kebaya', buat: () => ({ sash: 0xd8456a, depan: 'kebaya' }) },
    { id: 'tunik', name: 'Tunik', buat: (w) => ({ depan: 'koko', kerah: gelap(w, 0.75), tunik: true }) },
    { id: 'gamis', name: 'Gamis', penuh: true, buat: (w) => ({ skirt: w }) },
    { id: 'gaun', name: 'Gaun', penuh: true, buat: (w) => ({ skirt: w, mekar: true, sash: gelap(w, 0.7), pendek: true }) },
  ],
}
export const BAWAH = {
  pria: [
    { id: 'celana', name: 'Celana', buat: (w) => ({ legs: w }) },
    { id: 'sampiang', name: 'Sampiang', kain: true, buat: (w) => ({ legs: 0x45302a, wrap: w }) },
    { id: 'sarung', name: 'Sarung', kain: true, buat: (w) => ({ skirt: w }) },
  ],
  wanita: [
    { id: 'rok', name: 'Rok', kain: true, buat: (w) => ({ skirt: w }) },
    { id: 'celana', name: 'Celana', buat: (w) => ({ legs: w }) },
  ],
}

export const MUKA = [{ id: 'bulat', name: 'Bulat' }, { id: 'lonjong', name: 'Lonjong' }, { id: 'kotak', name: 'Kotak' }, { id: 'tembam', name: 'Tembam' }, { id: 'lancip', name: 'Lancip' }]
export const MATA = [{ id: 'bulat', name: 'Bulat' }, { id: 'besar', name: 'Besar' }, { id: 'sipit', name: 'Sipit' }, { id: 'senyum', name: 'Tersenyum' }]
export const ALIS = [{ id: 'biasa', name: 'Biasa' }, { id: 'tipis', name: 'Tipis' }, { id: 'tebal', name: 'Tebal' }, { id: 'tegas', name: 'Tegas' }, { id: 'datar', name: 'Datar' }]
export const MULUT = [{ id: 'senyum', name: 'Senyum' }, { id: 'lebar', name: 'Lebar' }, { id: 'tertawa', name: 'Tertawa' }, { id: 'kalem', name: 'Kalem' }, { id: 'cool', name: 'Cool' }]
export const KUMIS = [{ id: 'tanpa', name: 'Tanpa' }, { id: 'tipis', name: 'Kumis tipis' }, { id: 'tebal', name: 'Kumis tebal' }, { id: 'jenggot', name: 'Jenggot' }, { id: 'brewok', name: 'Brewok' }]
export const KACAMATA = [{ id: 'tanpa', name: 'Tanpa' }, { id: 'bulat', name: 'Bulat' }, { id: 'kotak', name: 'Kotak' }, { id: 'hitam', name: 'Hitam' }]
// Hiasan boleh lebih dari satu. `bisa` menyaring yang akan bertumpuk dengan pakaian atau tutup kepalanya.
const berkerudung = (r) => r.kepala === 'kerudung' || r.kepala === 'pasmina'
export const HIAS = [
  { id: 'kalung', name: 'Kalung', bisa: (r) => !berkerudung(r) && !['jas', 'koko', 'kemeja', 'tunik'].includes(r.baju) },
  { id: 'anting', name: 'Anting', bisa: (r) => r.jk === 'wanita' && !!KEPALA.wanita.find((k) => k.id === r.kepala)?.telinga },
  { id: 'selempang', name: 'Selempang', bisa: () => true },
  { id: 'bunga', name: 'Bunga dada', bisa: () => true },
  { id: 'gelang', name: 'Gelang', bisa: () => true },
]

export const BADAN = [{ id: 'sedang', name: 'Sedang', lebar: 1 }, { id: 'ramping', name: 'Ramping', lebar: 0.86 }, { id: 'tegap', name: 'Tegap', lebar: 1.1 }, { id: 'berisi', name: 'Berisi', lebar: 1.22 }]
export const TINGGI = [{ id: 'mungil', name: 'Mungil', tinggi: 0.87 }, { id: 'sedang', name: 'Sedang', tinggi: 1 }, { id: 'semampai', name: 'Semampai', tinggi: 1.06 }, { id: 'jangkung', name: 'Jangkung', tinggi: 1.12 }]
// Ayunan kaki dan tangan, bukaan lengan, pantulan, goyangan badan, condong, irama langkah, putaran pinggul, gelengan kepala.
export const JALAN = [
  { id: 'santai', name: 'Santai', kaki: 0.75, tangan: 0.675, buka: 0.42, pantul: 0.09, goyang: 0.04, condong: 0.07, irama: 1, pinggul: 0, kepala: 0 },
  { id: 'gagah', name: 'Gagah', kaki: 0.95, tangan: 0.95, buka: 0.62, pantul: 0.05, goyang: 0.08, condong: -0.06, irama: 0.85, pinggul: 0, kepala: 0 },
  { id: 'anggun', name: 'Anggun', kaki: 0.4, tangan: 0.22, buka: 0.28, pantul: 0.03, goyang: 0.02, condong: 0, irama: 1.3, pinggul: 0.16, kepala: 0.05 },
  { id: 'santun', name: 'Santun', kaki: 0.45, tangan: 0.12, buka: 0.3, pantul: 0.03, goyang: 0.01, condong: 0.14, irama: 1.1, pinggul: 0, kepala: 0 },
  { id: 'riang', name: 'Riang', kaki: 0.85, tangan: 1.15, buka: 0.55, pantul: 0.26, goyang: 0.07, condong: 0.05, irama: 1, pinggul: 0, kepala: 0.12 },
  { id: 'lenggang', name: 'Lenggang', kaki: 0.7, tangan: 0.75, buka: 0.5, pantul: 0.05, goyang: 0.14, condong: 0, irama: 0.9, pinggul: 0.3, kepala: 0.14 },
  { id: 'gesit', name: 'Gesit', kaki: 0.9, tangan: 1, buka: 0.4, pantul: 0.12, goyang: 0.05, condong: 0.2, irama: 1.35, pinggul: 0, kepala: 0 },
]

// Titik awal yang siap pakai, sepasang untuk tiap adat.
export const TOKOH = [
  { id: 'uda', name: 'Uda', adat: 'minang', rupa: { jk: 'pria', kepala: 'destar', kain: '#b92b30', baju: 'kurung', corak: 'songket', warna: '#b92b30', bawah: 'sampiang', corakBawah: 'songket', warnaBawah: '#7a1c22' } },
  { id: 'uni', name: 'Uni', adat: 'minang', rupa: { jk: 'wanita', kepala: 'tikuluak', kain: '#b92b30', baju: 'kurung', corak: 'songket', warna: '#d84a6e', bawah: 'rok', corakBawah: 'songket', warnaBawah: '#7a1c22' } },
  { id: 'mas', name: 'Mas', adat: 'jawa', rupa: { jk: 'pria', kepala: 'blangkon', kain: '#2b2026', baju: 'beskap', corak: 'songket', warna: '#2f7f68', bawah: 'sarung', corakBawah: 'kawung', warnaBawah: '#6b3f1f' } },
  { id: 'mbak', name: 'Mbak', adat: 'jawa', rupa: { jk: 'wanita', kepala: 'sanggul', kain: '#d84a6e', baju: 'kebaya', corak: 'songket', warna: '#f7e4c0', bawah: 'rok', corakBawah: 'kawung', warnaBawah: '#6b3f1f' } },
]
const POLOS = {
  rambut: RAMBUT[0][0], muka: 'bulat', kulit: KULIT[2][0], mata: 'bulat', alis: 'biasa', mulut: 'senyum', bibir: BIBIR[0][0], kumis: 'tanpa',
  kacamata: 'tanpa', hias: [], sepatu: '#2b2026', badan: 'sedang', tinggi: 'sedang', jalan: 'santai',
}
export const dasar = (adat, jk) => ({ ...POLOS, ...TOKOH.find((t) => t.adat === adat && t.rupa.jk === jk).rupa })
export const mirip = (rupa, tokoh) => Object.entries(tokoh.rupa).every(([k, v]) => rupa[k] === v)

const nilai = (o) => o.id ?? o[0]
const sumber = (jk) => ({
  kepala: KEPALA[jk], kain: WARNA, rambut: RAMBUT, muka: MUKA, kulit: KULIT, mata: MATA, alis: ALIS, mulut: MULUT, bibir: BIBIR, kumis: jk === 'pria' ? KUMIS : KUMIS.slice(0, 1),
  baju: BAJU[jk], corak: CORAK, warna: WARNA, bawah: BAWAH[jk], corakBawah: CORAK, warnaBawah: WARNA, kacamata: KACAMATA, sepatu: WARNA, badan: BADAN, tinggi: TINGGI, jalan: JALAN,
})
// Rupa dari penyimpanan HP diperiksa dulu: yang tidak dikenal kembali ke bawaan.
export function sah(rupa) {
  if (!rupa || !Object.hasOwn(KEPALA, rupa.jk)) return null
  const hasil = dasar('minang', rupa.jk)
  for (const [k, daftar] of Object.entries(sumber(rupa.jk))) if (daftar.some((o) => nilai(o) === rupa[k])) hasil[k] = rupa[k]
  hasil.hias = HIAS.filter((h) => Array.isArray(rupa.hias) && rupa.hias.includes(h.id)).map((h) => h.id)
  return hasil
}
export function acak(jk, dadu = Math.random) {
  const hasil = { jk, hias: HIAS.filter(() => dadu() < 0.3).map((h) => h.id) }
  for (const [k, daftar] of Object.entries(sumber(jk))) hasil[k] = nilai(daftar[Math.floor(dadu() * daftar.length)])
  return hasil
}

export function spesifikasi(r) {
  const cari = (daftar, id) => daftar.find((o) => o.id === id)
  const baju = cari(BAJU[r.jk], r.baju)
  const bawah = cari(BAWAH[r.jk], r.bawah)
  const wanita = r.jk === 'wanita'
  return {
    body: r.warna,
    corak: r.corak,
    ...(baju.penuh ? { corakBawah: r.corak } : { ...bawah.buat(r.warnaBawah), corakBawah: r.corakBawah }),
    ...baju.buat(r.warna),
    hat: r.kepala,
    kain: r.kain,
    rambut: r.rambut,
    hijab: berkerudung(r),
    girl: wanita,
    telinga: !!cari(KEPALA[r.jk], r.kepala).telinga,
    kulit: r.kulit,
    hidung: gelap(r.kulit, 0.93),
    mata: r.mata,
    alisnya: r.alis,
    mulut: r.mulut,
    bibir: wanita ? r.bibir : r.kulit === KULIT.at(-1)[0] ? '#8a3a30' : BIBIR[0][0],
    kacamata: r.kacamata,
    kumisnya: r.kumis,
    hias: HIAS.filter((h) => r.hias.includes(h.id) && h.bisa(r)).map((h) => h.id),
    sepatu: r.sepatu,
    muka: r.muka,
    lebar: cari(BADAN, r.badan).lebar,
    tinggi: cari(TINGGI, r.tinggi).tinggi,
    jalan: cari(JALAN, r.jalan),
  }
}
