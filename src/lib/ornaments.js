// Ornamen vektor buatan sendiri. Dipakai di scene Three.js (path) dan CSS (data URI).

// Menggeser dan menskala path berbentuk [[cmd, x, y, x, y, ...], ...].
function shift(cmds, ox, s) {
  return cmds
    .map(([c, ...n]) => c + n.map((v, i) => (i % 2 === 0 ? ox + v * s : v * s).toFixed(2)).join(' '))
    .join(' ')
}

// Satu gonjong: tanduk atap rumah gadang, lebar 200, tinggi 120 (y ke bawah).
const GONJONG = [
  ['M', 0, 120],
  ['L', 0, 100],
  ['C', 10, 96, 22, 80, 30, 56],
  ['C', 34, 44, 38, 26, 46, 4],
  ['C', 48, 0, 50, 0, 52, 4],
  ['C', 52, 20, 50, 36, 56, 52],
  ['C', 64, 70, 80, 84, 100, 84],
  ['C', 120, 84, 136, 70, 144, 52],
  ['C', 150, 36, 148, 20, 148, 4],
  ['C', 150, 0, 152, 0, 154, 4],
  ['C', 162, 26, 166, 44, 170, 56],
  ['C', 178, 80, 190, 96, 200, 100],
  ['L', 200, 120],
  ['Z'],
]

// Barisan n gonjong yang bersisian.
export function gonjongRow(n = 3) {
  const step = 200
  const parts = []
  for (let i = 0; i < n; i++) parts.push(shift(GONJONG, i * step, 1))
  return parts.join(' ')
}

// Kayon / gunungan: siluet runcing simetris, lebar 100, tinggi 160.
export const KAYON =
  'M20 160 L20 110 C14 100 14 90 22 82 C12 72 16 56 30 50 C26 40 34 28 44 24 C48 16 50 8 50 0 ' +
  'C50 8 52 16 56 24 C66 28 74 40 70 50 C84 56 88 72 78 82 C86 90 86 100 80 110 L80 160 Z'

const GOLD = '%23E3B04C'

// Pucuk rebung: segitiga songket berlapis, ubin 28 x 24.
export const PUCUK_REBUNG_CSS = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='28' height='24' viewBox='0 0 28 24'%3E%3Cpath d='M0 24 L14 0 L28 24 Z' fill='none' stroke='${GOLD}' stroke-width='1.2'/%3E%3Cpath d='M8 24 L14 11 L20 24 Z' fill='${GOLD}'/%3E%3C/svg%3E")`

// Kawung: empat elips mengelilingi satu titik, ubin 40 x 40.
export const KAWUNG_CSS = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'%3E%3Cg fill='none' stroke='${GOLD}' stroke-width='0.8' opacity='0.35'%3E%3Cellipse cx='20' cy='8' rx='6' ry='9'/%3E%3Cellipse cx='20' cy='32' rx='6' ry='9'/%3E%3Cellipse cx='8' cy='20' rx='9' ry='6'/%3E%3Cellipse cx='32' cy='20' rx='9' ry='6'/%3E%3C/g%3E%3Ccircle cx='20' cy='20' r='1.6' fill='${GOLD}' opacity='0.5'/%3E%3C/svg%3E")`

// Rumah gadang: atap bergonjong (dari GONJONG), badan melebar ke atas, jendela berlubang
// (berlawanan arah jarum jam agar menjadi lubang), tiang, dan tangga. Lebar 202, tinggi 236.
const RUMAH = [
  ...GONJONG,
  ['M', 12, 118], ['L', 188, 118], ['L', 180, 190], ['L', 20, 190], ['Z'],
  ['M', 22, 186], ['L', 30, 186], ['L', 30, 236], ['L', 22, 236], ['Z'],
  ['M', 56, 186], ['L', 64, 186], ['L', 64, 236], ['L', 56, 236], ['Z'],
  ['M', 96, 186], ['L', 104, 186], ['L', 104, 236], ['L', 96, 236], ['Z'],
  ['M', 136, 186], ['L', 144, 186], ['L', 144, 236], ['L', 136, 236], ['Z'],
  ['M', 170, 186], ['L', 178, 186], ['L', 178, 236], ['L', 170, 236], ['Z'],
  ['M', 184, 186], ['L', 192, 186], ['L', 202, 236], ['L', 194, 236], ['Z'],
  ['M', 40, 134], ['L', 40, 166], ['L', 56, 166], ['L', 56, 134], ['Z'],
  ['M', 92, 134], ['L', 92, 170], ['L', 108, 170], ['L', 108, 134], ['Z'],
  ['M', 144, 134], ['L', 144, 166], ['L', 160, 166], ['L', 160, 134], ['Z'],
]

// Barisan n rumah gadang berjajar.
export function rumahGadangRow(n = 3) {
  return Array.from({ length: n }, (_, i) => shift(RUMAH, i * 232, 1)).join(' ')
}

// Kayon bergaya wayang: lubang berlian (berlawanan arah jarum jam) tempat cahaya menembus.
export const KAYON_WAYANG =
  KAYON +
  ' M50 50 L44 60 L50 70 L56 60 Z M50 88 L42 100 L50 112 L58 100 Z M50 124 L45 135 L50 146 L55 135 Z' +
  ' M30 95 L26 100 L30 105 L34 100 Z M70 95 L66 100 L70 105 L74 100 Z'

// Pita songket Minang: berlian bersusun di antara dua garis tepi, ubin 48 x 32.
export const SONGKET_CSS = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='32' viewBox='0 0 48 32'%3E%3Cg fill='none' stroke='${GOLD}' stroke-width='1' opacity='0.7'%3E%3Cpath d='M0 2H48M0 30H48'/%3E%3Cpath d='M24 5L37 16L24 27L11 16Z'/%3E%3C/g%3E%3Cpath d='M24 10L31 16L24 22L17 16Z' fill='${GOLD}' opacity='0.8'/%3E%3Cpath d='M0 12L4 16L0 20M48 12L44 16L48 20' fill='${GOLD}' opacity='0.6'/%3E%3C/svg%3E")`

// Parang: dua gelombang diagonal berulang tanpa sambungan, ubin 32 x 32.
export const PARANG_CSS = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'%3E%3Cg fill='none' stroke='${GOLD}' stroke-width='1.2' opacity='0.16'%3E%3Cpath d='M0 16C8 16 8 8 16 8S24 0 32 0'/%3E%3Cpath d='M0 32C8 32 8 24 16 24S24 16 32 16'/%3E%3C/g%3E%3C/svg%3E")`

// Varian untuk latar gading: tembaga (brass) dan lebih redup agar teks tetap terbaca.
const toBrass = (css) => css.replaceAll('%23E3B04C', '%237A5410')
export const KAWUNG_BRASS_CSS = toBrass(KAWUNG_CSS).replace("opacity='0.35'", "opacity='0.2'").replace("opacity='0.5'", "opacity='0.3'")
export const PARANG_BRASS_CSS = toBrass(PARANG_CSS).replace("opacity='0.16'", "opacity='0.16'")

// Lajur songket tegak: rantai berlian di antara dua garis tepi, ubin 32 x 48 (skala mengikuti lebar elemen).
export const LAJUR_CSS = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='48' viewBox='0 0 32 48'%3E%3Cg fill='none' stroke='${GOLD}' stroke-width='1' opacity='0.7'%3E%3Cpath d='M2 0V48M30 0V48'/%3E%3Cpath d='M16 5L27 24L16 43L5 24Z'/%3E%3C/g%3E%3Cpath d='M16 11L22 24L16 37L10 24Z' fill='${GOLD}' opacity='0.8'/%3E%3C/svg%3E")`

// Siluet aksen latar. fill diisi dengan fill-rule evenodd (subpath di dalam menjadi lubang).
// cut adalah garis detail (pohon hayat), digambar emas tipis.
export const SILUET = {
  gunungan: {
    vb: '0 0 200 300',
    fill:
      'M100 0 C110 34 146 62 166 108 C186 154 184 196 166 224 L34 224 C16 196 14 154 34 108 C54 62 90 34 100 0 Z ' +
      'M58 224 H142 V276 H58 Z M88 240 H112 V276 H88 Z ' +
      'M46 276 H154 V284 H46 Z M36 284 H164 V292 H36 Z',
    cut:
      // Bingkai dalam daun, lalu pohon hayat: batang dan tiga pasang cabang berpilin.
      'M100 22 C108 48 138 72 154 112 C170 152 170 188 156 212 H44 C30 188 30 152 46 112 C62 72 92 48 100 22 Z ' +
      'M100 48 V204 ' +
      'M100 82 C88 86 80 94 82 104 C84 112 94 110 92 102 M100 82 C112 86 120 94 118 104 C116 112 106 110 108 102 ' +
      'M100 122 C82 126 68 138 68 154 C68 166 82 166 80 154 M100 122 C118 126 132 138 132 154 C132 166 118 166 120 154 ' +
      'M100 168 C80 172 62 182 60 198 M100 168 C120 172 138 182 140 198',
  },
}
