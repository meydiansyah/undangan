// Ucapan para tamu. Tiap kalimat hanya muncul sekali sampai semuanya terpakai,
// dan sisanya diingat di perangkat supaya kunjungan berikutnya tidak mulai dari awal.
const UCAPAN = {
  tamu: [
    'Datang dengan siapa?', 'Sudah makan?', 'Kenal mempelai dari mana?', 'Sudah lihat galerinya?', 'Rumahnya jauh dari sini?',
    'Sudah foto dengan mempelai?', 'Melatinya sudah dapat berapa?', 'Sudah baca kisah mereka?', 'Mau main bola rotan?', 'Baju saya cocok, tidak?',
    'Sudah simpan tanggalnya?', 'Bisa ikut menari, kan?', 'Tahu jalan ke lokasinya?', 'Habis ini mau ke mana?', 'Kelihatan air terjunnya?',
    'Sudah coba main musik?', 'Kamu teman siapa?', 'Lompatmu setinggi apa?', 'Sudah cicipi kuenya?', 'Nanti datang akad juga?',
    'Siapa yang tadi terharu?', 'Perahunya mau ke mana, ya?', 'Ayamnya punya siapa, ya?', 'Suka lagunya?', 'Sudah sapa penarinya?',
    'Lampionnya terbang ke mana?', 'Lihat kado sebesar itu?', 'Capek? Istirahat dulu, yuk?', 'Sudah buka papan ayatnya?', 'Pelaminannya megah, ya?',
    'Mau ketemu mempelainya?', 'Sudah kelilingi pelataran?', 'Sudah kasih selamat?', 'Gunungnya cantik, bukan?', 'Mau duduk dekat musik?',
  ],
  penari: ['Ayo ikut menari!', 'Hafal gerakannya?', 'Ikuti ketukannya, ya!', 'Putar sekali lagi?', 'Tangannya yang lentur!', 'Latihannya tiga minggu, lho!'],
  pemusik: ['Mau coba main?', 'Suka iramanya?', 'Dengarkan saling isinya!', 'Mau lagu apa lagi?', 'Pukul yang tengah, ya!'],
  baca: ['Oh, begitu ceritanya!', 'Sudah kucatat tanggalnya.', 'Manis sekali kisahnya.', 'Fotonya bagus-bagus!', 'Aamiin, semoga berkah.', 'Tulisannya rapi, ya.'],
  makan: ['Enak sekali!', 'Bumbunya meresap!', 'Tambah lagi, ah.', 'Kamu harus coba ini!', 'Resepnya siapa, ya?', 'Pas sekali rasanya.'],
  gendang: ['Dung, tak, dung!', 'Iramanya pas, kan?', 'Seru juga, ya!', 'Dengar pukulanku!'],
  ikutTari: ['Ayo, menari bersama!', 'Aku hafal gerakannya!', 'Lagunya enak!', 'Jangan malu-malu!'],
  bola: ['Oper ke sini!', 'Tangkap!', 'Bagus!', 'Tinggi sekali!', 'Sekali lagi!', 'Awas bolanya!'],
  jabat: ['Senang berkenalan!', 'Hangat sekali salamannya!', 'Sehat selalu, ya!', 'Terima kasih sudah menyapa!', 'Semoga betah di sini!', 'Sampai jumpa di resepsi!'],
  mempelai: ['Terima kasih sudah datang!', 'Mohon doanya, ya!', 'Mau foto bersama?', 'Senang sekali kamu datang!'],
}

const simpan = (key, value) => {
  try {
    if (value === undefined) return JSON.parse(localStorage.getItem(key))
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Penyimpanan diblokir: cukup diingat selama permainan.
  }
  return null
}

export function obrolan(siapa, lines = UCAPAN[siapa]) {
  const key = `obrolan-${siapa}`
  const known = simpan(key)
  let left = Array.isArray(known) ? known.filter((i) => Number.isInteger(i) && i >= 0 && i < lines.length) : []
  let last = -1
  return () => {
    if (!left.length) {
      left = lines.map((_, i) => i)
      for (let i = left.length; i-- > 1; ) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[left[i], left[j]] = [left[j], left[i]]
      }
      // Putaran baru tidak dibuka dengan kalimat yang barusan diucapkan.
      if (left.at(-1) === last) left.unshift(left.pop())
    }
    last = left.pop()
    simpan(key, left)
    return lines[last]
  }
}
