// Pose foto bersama. tangan = letak telapak kiri dan kanan di layar (satuan badan, bahu di x 0.31 dan y 1.12); kosong berarti tergantung biasa.
// kepala = angguk, toleh, miring. `berdua` hanya muncul bila ada partner, dan keduanya berdiri rapat.
// `mempelai`: kedua mempelai ikut berpose. Untuk orang di sisi kanan semuanya dicerminkan.
export const POSE = [
  { id: 'salam', name: 'Salam', salam: true },
  { id: 'gandengan', name: 'Gandengan', berdua: true, tangan: [[-0.74, 1.46, 0.22], [0.7, 0.88, 0.12]], miring: -0.05, kepala: [0, 0.1, -0.12] },
  { id: 'hati-berdua', name: 'Hati berdua', berdua: true, tangan: [null, [0.58, 1.2, 0.44]], hati: [0.7, 1.42, 0.54, 1.25], satu: true, kepala: [0, 0.2, -0.1] },
  { id: 'dua-jari', name: 'Dua jari', mempelai: true, tangan: [[-0.6, 1.24, 0.5]], jari: 'dua', miring: 0.05, kepala: [0, 0, 0.14] },
  { id: 'hati', name: 'Hati', mempelai: true, tangan: [[-0.17, 0.96, 0.52], [0.17, 0.96, 0.52]], hati: [0, 1.08, 0.62, 1], kepala: [0, 0, 0.1] },
  { id: 'jempol', name: 'Jempol', mempelai: true, tangan: [[-0.42, 1.08, 0.58]], jari: 'jempol', kepala: [0, 0, 0.08] },
  { id: 'lambai', name: 'Lambai', mempelai: true, tangan: [[-0.8, 1.48, 0.2]], miring: 0.05, kepala: [0, 0, 0.12] },
  { id: 'gagah', name: 'Bersedekap', tangan: [[0.14, 0.95, 0.42], [-0.14, 1.05, 0.46]], buka: 0.14, kepala: [-0.06, 0, 0] },
  { id: 'lompat', name: 'Lompat', tangan: [[-0.74, 1.54, 0.12], [0.74, 1.54, 0.12]], kaki: [-0.75, 0.55], buka: 0.2, naik: 0.5, kepala: [-0.08, 0, 0.06] },
]
