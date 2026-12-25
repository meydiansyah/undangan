// Denah pelataran dan data layar awal. Tanpa three.js, supaya tombol muncul sebelum dunia 3D selesai diunduh.
export const ADAT = [
  { id: 'minang', name: 'Minang' },
  { id: 'jawa', name: 'Jawa' },
]

// Taman simetris: jalan utama dari gerbang ke pelaminan, dipotong tiga jalan melintang. Tiap tempat berdiri di sisi
// utara jalannya dan menghadap selatan (arah kamera). Urutan = urutan undangan. ring = jarak cincin ke selatan.
// box = tapak bendanya [kiri, kanan, belakang, depan].
export const PLACES = [
  { id: 'gerbang', name: 'Gerbang', x: 0, z: 20, ring: -2.2 },
  { id: 'mempelai', name: 'Mempelai', x: -12, z: 12, box: [-2.5, 2.5, -0.4, 0.5] },
  { id: 'acara', name: 'Hari Bahagia', x: -17, z: 4, box: [-2.3, 2.3, -0.6, 0.3] },
  { id: 'ayat', name: 'Ayat', x: -12.6, z: -4, box: [-1.9, 1.9, -1.9, 1.9] },
  { id: 'kisah', name: 'Kisah Kami', x: -16, z: -11.5, box: [-3.9, 3.9, -0.7, 0.8] },
  { id: 'galeri', name: 'Galeri Kami', x: 14.8, z: -11.5, box: [-5.7, 6.1, -0.4, 0.3] },
  { id: 'lokasi', name: 'Lokasi Acara', x: 17, z: 4, box: [-1.7, 1.7, -0.6, 0.6] },
  { id: 'hadiah', name: 'Amplop Digital', x: 12, z: 12, box: [-1.9, 1.9, -1, 1.1] },
  { id: 'prasmanan', name: 'Prasmanan', x: 17, z: 12, box: [-2, 2.9, -1.2, 0.9] },
  { id: 'penutup', name: 'Pelaminan', x: 0, z: -13, box: [-5.6, 5.6, -2.6, 1.3] },
].map((p) => ({ ring: 2.6, ...p }))

export const PLAZA = 8.5
export const ROAD = 2.6 // lebar jalan
const LANES = [15.1, 7.1, -8.4] // jalan melintang
export const ROADS = [
  [0, 21.5, 0, -10.6],
  [-12, LANES[0], 16, LANES[0]],
  [-17, LANES[1], 17, LANES[1]],
  [-16, LANES[2], 14.8, LANES[2]],
  [-12.6, -0.4, 12.6, -0.4],
]

// Hiasan berpasangan kiri dan kanan jalan utama: [x, z].
const pairs = (...list) => list.flatMap(([x, z]) => [[-x, z], [x, z]])
export const MARAWA = pairs([5.4, 20], [3.3, 11.2], [9.9, 3.2], [7.2, -11.6])
export const TORCHES = pairs([1.8, 17.6], [1.8, 12.9], [1.8, 9.6], [9.6, -5.6], [3.4, -10.9])
export const PAYUNG = pairs([6.4, 11.1])
export const TREES = [[-22, 11, true], [22, 11, true], [-23.5, -2, false], [23.5, -2, false], [-22, -16.5, true], [23.5, -16, true]]
export const RACKS = [[11.4, -3.3], [13.8, -3.3]]
export const GENDANG = [16.2, -3.3] // dimainkan tamu yang ingin ikut bermusik
// Volume musik (0-100) menurut jarak ke para pemusik: penuh di dekatnya, `sayup` di gerbang.
export const volume = (jarak, sayup = 8) => Math.round(sayup + (90 - sayup) * Math.max(0, 1 - Math.max(0, jarak - 3) / 26) ** 1.6)
// Keras suara ayam (0-1) menurut jaraknya: hilang setelah 18 satuan.
export const dengar = (jarak) => Math.max(0, 1 - Math.max(0, jarak - 2) / 16) ** 1.5
export const GATES = [-3.4, 3.4]
// Kamera saat berjalan. Dua terakhir ikut berputar bersama karakter, jadi arah tuasnya mengikuti layar.
export const KAMERA = [
  { id: 'tetap', name: 'Tetap', kabar: 'Kamera tetap menghadap pelaminan.' },
  { id: 'jauh', name: 'Dari jauh', kabar: 'Kamera dari jauh.' },
  { id: 'ikut', name: 'Di belakang', kabar: 'Kamera terkunci di belakang karakter. Geser ke samping untuk berbelok.', sentuh: 'Sisi kiri layar untuk berjalan, sisi kanan untuk berbelok.', putar: true },
  { id: 'mata', name: 'Mata sendiri', kabar: 'Geser layar untuk menoleh, pakai tuas untuk berjalan.', sentuh: 'Sisi kiri layar untuk berjalan, sisi kanan untuk menoleh.', putar: true },
]
export const PLANG = -7.6 // papan selamat datang, di sebelah kiri gapura
export const CHICKENS = [[-20.5, 9.8], [20.5, 9.8], [-8, 18.6], [8.5, 18.6]]

// Tempat dengan kegiatan khusus: berfoto dengan mempelai, memainkan alat musik, menari, dan pulang lewat gerbang.
export const SPOTS = [
  { id: 'foto', x: 0, z: -10.4, r: 3.4 },
  { id: 'musik', x: 12.6, z: -1.4, r: 2.6 },
  { id: 'tari', x: 0, z: 0, r: 7 },
  { id: 'pulang', x: 0, z: 23, r: 1.9 },
]
export const MELATI = 12

// Hidangan prasmanan tiap adat. Tiga pertama di rak belakang, sisanya di depan.
export const HIDANGAN = {
  minang: [
    { id: 'rendang', name: 'Rendang' },
    { id: 'teh', name: 'Teh talua', minum: true },
    { id: 'sate', name: 'Sate Padang' },
    { id: 'dendeng', name: 'Dendeng balado' },
    { id: 'lamang', name: 'Lamang tapai' },
  ],
  jawa: [
    { id: 'kuning', name: 'Nasi kuning' },
    { id: 'dawet', name: 'Es dawet', minum: true },
    { id: 'ingkung', name: 'Ayam ingkung' },
    { id: 'gudeg', name: 'Gudeg' },
    { id: 'klepon', name: 'Klepon' },
  ],
}
export const hidangan = (id) => Object.values(HIDANGAN).flat().find((h) => h.id === id)
export const SUAPAN = 3 // sekali ambil habis dalam tiga suap

// Bingkai galeri [x, y, lebar, tinggi], urut seperti daftar foto. Ukurannya mengikuti foto tegak dan mendatar.
export const FRAMES = [
  [-2.55, 2.75, 1.3, 1.95],
  [-4.45, 3.5, 1.8, 1.2],
  [-4.45, 1.85, 1.8, 1.2],
  [1.25, 2.75, 1.3, 1.95],
  [-0.65, 3.5, 1.8, 1.2],
  [3, 2.75, 1.3, 1.95],
  [-0.65, 1.85, 1.8, 1.2],
  [4.9, 3.5, 1.8, 1.2],
]

// Yang didekati kamera di tiap tempat, relatif terhadap tempatnya: titik tengah [x, y, z], lebar, tinggi, lalu tinggi kamera di atasnya.
export const SHOTS = {
  gerbang: [[PLANG, 2, 0.1, 2.8, 3], ...GATES.map((x) => [x, 1.55, 0.7, 1.9, 2.4])], // papan selamat datang, lalu tanggal akad dan resepsi di tiang gapura
  mempelai: [1.3, -1.3].map((x) => [x, 2.1, 0, 2.5, 4.2]),
  acara: [0, 0, 0].map(() => [0, 2.6, 0, 4.5, 3.8]),
  ayat: [[0, 2.65, 0.4, 3.4, 4.7]],
  kisah: [0, 1, 2].map((i) => [(i - 1) * 2.2, 2.15, 0.1, 2.1, 3.5]),
  // Bagian pertama memperlihatkan seluruh dinding, sisanya satu per satu foto.
  galeri: [[0.22, 2.6, 0, 12, 4.6], ...FRAMES.map(([x, y, w, h]) => [x, y, 0, w + 0.4, h + 0.4])],
  lokasi: [[0, 2.95, 0.3, 3.4, 5.4]],
  hadiah: [[0, 3.55, -0.7, 3.5, 2.3], [-0.95, 0.95, 0.9, 1.9, 2.2], [0.95, 0.75, 0.75, 1.6, 1.8]],
  prasmanan: [[0, 2.1, 0, 3.9, 4.2, 1.8]],
  penutup: [[0, 1.85, 0, 4.3, 5.2], [0, 1.25, 1.9, 3.6, 2.3]], // salam penutup, lalu buku ucapan
  foto: [[0, 2.45, 1.4, 2.7, 3.4]],
}

// Bagian yang dituju bila papan digeser: d = 1 ke kanan, -1 ke kiri. Yang berjajar dipilih menurut letaknya,
// yang bertumpuk di satu papan menurut urutannya. -1 bila tidak ada.
export function tetangga(id, i, d) {
  const [x, y] = SHOTS[id][i]
  const near = SHOTS[id]
    .map(([px, py], n) => ({ n, side: (px - x) * d, far: Math.hypot(px - x, (py - y) * 2) }))
    .filter((p) => p.side > 0.3 && !(id === 'galeri' && !p.n))
    .sort((a, b) => a.far - b.far)[0]
  if (near) return near.n
  return SHOTS[id][i + d]?.[0] === x ? i + d : -1
}
