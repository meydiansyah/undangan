// Rangkaian gerak tari. Tanpa three.js: hanya menghitung sikap badan untuk fase w (radian; satu putaran = langkah kiri lalu kanan).
const { sin, abs, max, tanh, PI } = Math
// Ayunan yang menyentak lalu menahan, bukan mengalun rata.
const tegas = (v) => tanh(2.2 * v) / tanh(2.2)

// Satu sikap:
// [bukaan lengan kiri, ayunan ke depan, bukaan lengan kanan, ayunan ke depan, ayunan kaki kiri, kaki kanan, buka kaki,
//  geser x, tinggi, putar pinggang, miring, bungkuk, angguk, toleh, miring kepala, geser kepala (boleh kosong)]
const minang = [
  // Tapak: melangkah ke samping, kedua piring terayun naik turun.
  (w, s = tegas(sin(w))) => [1.45 - 0.45 * s, -0.35, 1.45 + 0.45 * s, -0.35, -0.6 * max(0, s), -0.6 * max(0, -s), 0.1, 0.34 * s, -0.08 * abs(sin(w + PI / 2)), 0.18 * s, -0.1 * s, 0.03, 0, 0.15 * s, 0.12 * s],
  // Silek: kuda-kuda rendah, tangan mendorong bergantian.
  (w, s = tegas(sin(w))) => [0.35, -0.85 + 0.85 * s, 0.35, -0.85 - 0.85 * s, 0.55 * s, -0.55 * s, 0.24, 0.1 * s, -0.17 + 0.05 * abs(s), 0.6 * s, 0, 0.14, -0.08, -0.4 * s, 0],
  // Berputar dengan lengan terbentang.
  (w, s = sin(w * 2)) => [1.7 + 0.15 * s, -0.15, 1.7 - 0.15 * s, -0.15, 0.4 * s, -0.4 * s, 0.05, 0, 0.05 * abs(s), 0, 0.06 * s, 0, -0.1, 0, 0],
  // Galombang: merunduk dan bertepuk, lalu membuka tangan tinggi-tinggi.
  (w, a = 0.5 + 0.5 * sin(w), s = sin(w / 2)) => [-0.15 + 2.05 * a, -1.25 + 1.05 * a, -0.15 + 2.05 * a, -1.25 + 1.05 * a, -0.5 * a * max(0, s), -0.5 * a * max(0, -s), 0.2 * (1 - a), 0, -0.17 * (1 - a) + 0.07 * a, 0, 0.08 * s * a, 0.2 * (1 - a), 0.12 - 0.26 * a, 0, 0.08 * s],
  // Indang: duduk berbanjar, menepuk bergantian sambil condong ke kiri dan kanan.
  (w, s = tegas(sin(w)), c = tegas(sin(w * 2))) => [0.1 + 0.95 * max(0, s), -1.2 - 0.25 * c, 0.1 + 0.95 * max(0, -s), -1.2 + 0.25 * c, -1.35, -1.35, 0.12, 0, -0.34, 0.25 * s, 0.22 * s, 0.12, 0.05, 0.25 * s, 0.15 * s],
  // Lompat piring: melompat pada tiap ketukan, kaki menendang bergantian, piring di atas kepala.
  (w, s = sin(w), b = abs(s)) => [2 - 0.9 * b, -0.3, 2 - 0.9 * b, -0.3, -0.95 * max(0, s), -0.95 * max(0, -s), 0.12, 0.14 * s, 0.34 * b - 0.07, 0.22 * s, -0.13 * s, 0, -0.08, 0, 0.1 * s],
]
const jawa = [
  // Lembehan: satu tangan melambai, tangan lain di depan dada.
  (w, s = sin(w)) => [1.1 + 0.3 * s, -0.3, -0.4, -1.15 + 0.12 * s, -0.16 * max(0, s), -0.16 * max(0, -s), 0.04, 0.16 * s, -0.05 - 0.02 * abs(s), 0.2 * s, -0.09 * s, 0.03, 0, 0.35 * s, 0.13 * s],
  // Ukel: kedua tangan naik turun bergantian di depan badan.
  (w, a = 0.5 + 0.5 * sin(w), s = sin(w)) => [0.7 - 0.5 * a, -0.2 - 1.35 * a, 0.2 + 0.5 * a, -1.55 + 1.35 * a, -0.1 * a, -0.1 * (1 - a), 0.06, 0.06 * s, -0.08, 0.28 * s, 0.06 * s, 0.05, 0.05, -0.3 * s, -0.12 * s],
  // Kengser: bergeser halus dengan langkah kecil, kedua lengan terbentang.
  (w, s = sin(w / 2)) => [1.15 + 0.22 * sin(w * 2), -0.25, 1.15 - 0.22 * sin(w * 2), -0.25, 0.14 * sin(w * 4), -0.14 * sin(w * 4), 0.05, 0.42 * s, -0.07, 0.15 * s, -0.05 * s, 0, 0, 0.35 * s, 0.1 * sin(w)],
  // Berputar pelan, satu tangan terangkat.
  (w, s = sin(w)) => [1.85 + 0.12 * s, -0.2, 0.55, -0.55, 0.16 * s, -0.16 * s, 0.03, 0, -0.04 - 0.04 * abs(s), 0, 0.05, 0, -0.06, 0.12, 0.12],
  // Kebyok: selendang dilempar bergantian, badan dan kepala mengikuti tangan yang melempar.
  (w, s = tegas(sin(w)), a = 0.5 + 0.5 * s) => [0.2 + 1.3 * a, -1.1 + 0.8 * a, 1.5 - 1.3 * a, -0.3 - 0.8 * a, -0.16 * (1 - a), -0.16 * a, 0.06, -0.2 * s, -0.1 + 0.05 * abs(s), -0.4 * s, 0.1 * s, 0.04, 0.04, -0.45 * s, 0.1 * s],
  // Pacak gulu: badan tenang, satu tangan di pinggang, kepala bergeser ke kiri dan kanan.
  (w, s = sin(w)) => [0.75, -0.2, 0.9 + 0.2 * s, -0.95, 0, 0, 0.08, 0.06 * s, -0.06 - 0.06 * abs(s), 0.14 * s, 0, 0.02, 0, 0.3 * sin(w / 2), 0, 0.11 * sin(w * 2)],
]
const GAYA = { minang, jawa }
const PUTAR = { minang: 2, jawa: 3 } // gerak yang memutar badan satu lingkaran penuh
export const PANJANG = 4 * PI // tiap gerak dua putaran langkah

const NAMA = {
  minang: ['Tapak', 'Silek', 'Berputar', 'Galombang', 'Indang', 'Lompat piring'],
  jawa: ['Lembehan', 'Ukel', 'Kengser', 'Berputar pelan', 'Kebyok selendang', 'Pacak gulu'],
}
// Fase boleh negatif: penari yang menyusul mulai sebelum nol.
const urutan = (w, n) => ((Math.floor(w / PANJANG) % n) + n) % n
export const gerak = (gaya, w) => NAMA[gaya][urutan(w, NAMA[gaya].length)]

export const halus = (t) => t * t * (3 - 2 * t)

export function tari(gaya, w) {
  const moves = GAYA[gaya]
  const at = w / PANJANG
  const i = urutan(w, moves.length)
  const f = at - Math.floor(at)
  const sikap = (n) => {
    const p = moves[n % moves.length](w)
    p[15] ??= 0
    return p
  }
  const pose = sikap(i)
  // Di ujung gerak, sikapnya beralih perlahan ke gerak berikutnya.
  const k = halus(max(0, (f - 0.82) / 0.18))
  if (k) sikap(i + 1).forEach((v, n) => (pose[n] += (v - pose[n]) * k))
  return { pose, spin: i === PUTAR[gaya] ? halus(f) * 2 * PI : 0 }
}
