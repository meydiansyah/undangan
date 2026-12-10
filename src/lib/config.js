// Seluruh isi undangan ada di sini. Disalin dari undangan indoinvite 1646738.
const img = (f) => `/img/${f}`

export const couple = {
  bride: 'Nia',
  groom: 'Riski',
  opening:
    "Atas berkah dan rahmat Allah Subhanallahu Wa Ta'ala. Tanpa mengurangi rasa hormat, kami mengundang Bapak/Ibu/Saudara/i serta kerabat sekalian untuk menghadiri acara pernikahan kami:",
  salamArab: 'السَّلاَمُ عَلَيْكُمْ وَرَحْمَةُ اللهِ وَبَرَكَاتُهُ',
  coverLine:
    'Tanpa mengurangi rasa hormat, kami mengundang Bapak/Ibu/Saudara/i untuk hadir di acara kami.',
  bridePerson: {
    name: 'Putri Tsania Khoirini, Str.Kes',
    parents: 'Putri kedua dari Bapak Khoeron, SKM dan Ibu May Dia Wati',
    photo: img('galery_1646738_38897f682142bf3a.webp'),
    pos: '50% 50%',
  },
  groomPerson: {
    name: 'Riski Meydiansyah, S.Kom',
    parents: 'Putra ketiga dari Bapak Suwanto, SIP dan Ibu Syafnidar',
    photo: img('galery_1646738_fdaa438711a2e3d2.webp'),
    pos: '50% 50%',
  },
}

export const verse = {
  arab: 'وَمِنْ اٰيٰتِهٖٓ اَنْ خَلَقَ لَكُمْ مِّنْ اَنْفُسِكُمْ اَزْوَاجًا لِّتَسْكُنُوْٓا اِلَيْهَا وَجَعَلَ بَيْنَكُمْ مَّوَدَّةً وَّرَحْمَةًۗ اِنَّ فِيْ ذٰلِكَ لَاٰيٰتٍ لِّقَوْمٍ يَّتَفَكَّرُوْنَ',
  // \u00ad = titik penggalan kata; tidak terlihat kecuali saat kata dipenggal di ujung baris.
  id: 'Di antara tan\u00adda-tan\u00adda (ke\u00adbe\u00adsar\u00adan)-Nya ialah bahwa Dia men\u00adcip\u00adta\u00adkan pa\u00adsang\u00adan-pa\u00adsang\u00adan un\u00adtuk\u00admu dari (jenis) dirimu sen\u00addi\u00adri agar kamu merasa ten\u00adte\u00adram ke\u00adpa\u00adda\u00adnya. Dia men\u00adja\u00addi\u00adkan di an\u00adta\u00adra\u00admu rasa cinta dan kasih sa\u00adyang. Se\u00adsung\u00adguh\u00adnya pada yang de\u00admi\u00adki\u00adan itu be\u00adnar-be\u00adnar ter\u00adda\u00adpat tan\u00adda-tan\u00adda (ke\u00adbe\u00adsar\u00adan Allah) bagi kaum yang ber\u00adpi\u00adkir.',
  source: 'QS. Ar-Rum ayat 21',
}

export const story = {
  title: 'Doa yang Menunggu Waktu',
  paragraphs: [
    'Dari masa remaja, rasa kagum yang tumbuh diam-diam, hanya melalui layar Facebook dan Instagram, tanpa sapa, tanpa jumpa. Di tahun 2021 sempat memberi harapan untuk lebih dekat, sebelum akhirnya terpisah oleh jarak, waktu, dan blokir yang seolah menjadi tanda akhir.',
    'Namun semesta selalu punya cara untuk menyembuhkan dan mempertemukan kembali. Nyatanya, yang sungguh ditakdirkan tak akan pernah benar-benar hilang.',
    'Tahun 2024, pintu itu terbuka kembali. Kisah yang dulu sempat terhenti berlanjut, cerita dan canda tawa kembali terjalin. Kami belajar bahwa yang sungguh ditakdirkan akan selalu menemukan jalannya, hingga hari ini kami siap melangkah bersama selamanya.',
  ],
}

// c = lebar kolom, r = tinggi baris pada grid 6 kolom (desktop).
export const gallery = [
  { f: 'galery_1646738_143778edf9a04d4c.webp', c: 3, r: 3, wide: true, tall: true, pos: '50% 30%' },
  { f: 'galery_1646738_3e57ae4841ee443f.webp', c: 3, r: 2, wide: true, pos: '50% 40%' },
  { f: 'galery_1646738_2e1a1f686a3e464e.webp', c: 3, r: 2, wide: true, pos: '58% 68%' },
  { f: 'galery_1646738_6ea2914cfd22a26e.webp', c: 6, r: 3, pos: '50% 35%' },
  { f: 'galery_1646738_b774607640128c35.webp', c: 4, r: 2, wide: true, pos: '50% 35%' },
  { f: 'sampul_16467381796832146.jpeg', c: 2, r: 2, pos: '50% 30%' },
  { f: 'galery_1646738_8a452bba1f00b9bf.webp', c: 3, r: 2, wide: true, pos: '50% 40%' },
  { f: 'galery_1646738_e143d20a9a23e3f4.webp', c: 3, r: 2, wide: true, pos: '45% 45%' },
].map((g, i, all) => ({ ...g, src: img(g.f), alt: `Foto Nia dan Riski, ${i + 1} dari ${all.length}` }))

export const events = {
  place: 'Rumah Mempelai Wanita, Simpang 4 belakang Bank Nagari, Pasia Tiku',
  // Titik lokasi rumah mempelai wanita (dari pin Google Maps).
  coords: [-0.399446, 99.921158],
  akad: {
    name: 'Akad Nikah',
    day: 'Sabtu',
    date: 23,
    month: 'Januari 2027',
    time: '10:00 WIB s.d. selesai',
    maps: 'https://maps.google.com/?q=-0.399446,99.921158',
  },
  resepsi: {
    name: 'Resepsi',
    day: 'Minggu',
    date: 24,
    month: 'Januari 2027',
    time: '11:00 WIB s.d. selesai',
    maps: 'https://maps.app.goo.gl/AcBqiAmCVApwJ49r5',
  },
  // Hitung mundur menuju akad. Referensi menghitung ke 24 Jan 10:00, dikoreksi.
  countdownTo: '2027-01-23T10:00:00+07:00',
  endsAt: '2027-01-24T23:59:59+07:00',
}

export const gift = {
  intro: [
    'Merupakan suatu kehormatan dan kebahagiaan bagi kami sekeluarga, apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu. Atas kehadiran dan doa restunya, kami mengucapkan terima kasih.',
    'Doa restu Bapak/Ibu sekalian merupakan karunia yang sangat berarti bagi kami. Dan jika memberi merupakan ungkapan tanda kasih, Bapak/Ibu dapat memberi kado secara cashless. Terima kasih.',
  ],
  accounts: [
    { bank: 'BSI', number: '8062631140', holder: 'Riski Meydiansyah' },
    { bank: 'SeaBank', number: '901678293837', holder: 'Putri Tsania Khoirini' },
  ],
}

export const closing = {
  text: 'Merupakan suatu kebahagiaan dan kehormatan bagi kami, apabila Bapak/Ibu/Saudara/i berkenan hadir di acara kami.',
}

export const musicYoutubeId = 'Q7itd_vuSBI'
