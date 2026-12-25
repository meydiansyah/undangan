// Bunyi permainan: denting kecil buatan sendiri, dan musik adat dari YouTube.
import { loadApi } from '../lib/music.js'
import { volume, dengar } from './tata.js'
import rekamanAyam from './ayam.wav'

export const LAGU = {
  minang: { id: 'ZmtZ0WmVwiM', judul: 'Musik Instrumen Talempong Minangkabau', oleh: 'Gastarana Group' },
  jawa: { id: 'Z0uovG6_XJY', judul: 'Gending Manten Adat Jawa Kebo Giro', oleh: 'Layang Sworo' },
}
const TUNE = {
  minang: { base: 466, scale: [0, 200, 400, 500, 700] }, // talempong
  jawa: { base: 540, scale: [0, 240, 480, 720, 960] }, // laras slendro
}

let adat = 'minang'
let ctx

/* ---------- musik ---------- */

let player
let ready = false
let wanted = false
let ducked = false
// Pengeras suara HP kecil: yang sayup di komputer tidak terdengar di sana.
const SAYUP = matchMedia('(pointer: coarse)').matches ? 30 : 8
let level = volume(99, SAYUP) // mulai sayup, lalu naik sesuai jarak

// Baru diunduh setelah tamu mulai bermain, supaya tidak berebut jaringan dengan dunianya.
// onState('playing' | 'paused' | 'error')
export function playMusic(host, onState) {
  wanted = true
  if (ready) return player.playVideo()
  if (player) return
  player = {}
  loadApi()
    .then(() => {
      const loaded = LAGU[adat].id
      player = new window.YT.Player(host, {
        videoId: loaded,
        width: 200,
        height: 200,
        playerVars: { controls: 0, playsinline: 1, disablekb: 1 },
        events: {
          onReady: () => {
            ready = true
            player.setVolume(level)
            if (LAGU[adat].id !== loaded) player.cueVideoById(LAGU[adat].id)
            onState('paused')
            if (wanted) player.playVideo()
          },
          onStateChange: ({ data }) => {
            if (data === 0) player.playVideo() // diulang dari awal
            else if (data === 1) onState('playing')
            else if (data === 2) onState('paused')
          },
          onError: () => onState('error'),
        },
      })
    })
    .catch(() => {
      player = undefined
      onState('error')
    })
}
// Browser HP menahan musik yang tidak dimulai dari ketukan. Dipanggil tiap ketukan sampai musiknya benar-benar berbunyi.
export function susulMusik() {
  if (wanted && ready && ![1, 3].includes(player.getPlayerState())) player.playVideo()
}
export function pauseMusic() {
  wanted = false
  if (ready) player.pauseVideo()
}
// Musik mengecil saat tamu memainkan talempong, supaya nadanya tidak bertumpuk.
export const duck = (on) => (ducked = on)
// Dipanggil berkala dengan jarak ke pemusik. Volumenya bergeser perlahan, tidak melompat.
// ponytail: iPhone mengabaikan volume dari pemutar YouTube, jadi di sana kerasnya tetap. Perlu berkas audio sendiri untuk mengubahnya.
export function hear(distance) {
  const goal = ducked ? 8 : volume(distance, SAYUP)
  if (!ready || goal === level) return
  level += Math.sign(goal - level) * Math.min(Math.abs(goal - level), 6)
  player.setVolume(level)
}

export function setTune(id) {
  if (id === adat) return
  adat = id
  if (ready) player[wanted ? 'loadVideoById' : 'cueVideoById'](LAGU[id].id)
}

/* ---------- denting ---------- */

// Harus dipanggil dari ketukan pengguna, kalau tidak browser menolak berbunyi.
// Dengan false: disiapkan saja, supaya tombol Mulai langsung menanggapi. Bunyinya baru boleh menyala setelah ada ketukan.
export function wakeSound(on = true) {
  try {
    ctx ??= new AudioContext()
    if (!on || ctx.state === 'running') return
    // iPhone: tetap berbunyi walau tombol senyapnya aktif, sama seperti musiknya.
    if (navigator.audioSession) navigator.audioSession.type = 'playback'
    ctx.resume().catch(() => {})
  } catch {
    // Tanpa Web Audio, permainan tetap jalan tanpa denting.
  }
}

export function ting(step, volume = 0.13) {
  if (ctx?.state !== 'running') return
  const { base, scale } = TUNE[adat]
  const note = base * 2 ** (Math.floor(step / 5) + scale[((step % 5) + 5) % 5] / 1200)
  for (const [ratio, gain, length] of [[1, 1, 0.9], [2.76, 0.35, 0.35]]) {
    const osc = ctx.createOscillator()
    const amp = ctx.createGain()
    osc.frequency.value = note * ratio
    amp.gain.setValueAtTime(volume * gain, ctx.currentTime)
    amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + length)
    osc.connect(amp).connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + length)
  }
}

/* ---------- ayam ---------- */

// Rekaman ayam sungguhan oleh alys (domain publik, Wikimedia Commons), dipotong dan disambung menjadi satu berkas.
// Tiap potongan: [mulai, lama] dalam detik.
const AYAM = {
  petok: [[0, 0.78], [0.83, 0.92], [1.8, 0.81], [2.66, 1.36]],
  kaget: [[4.07, 1.24]],
  kokok: [[5.36, 2.16]],
}
let rekaman // diunduh setelah tamu mulai bermain, jadi tidak memperlambat pembukaan
export function siapkanAyam() {
  if (!ctx) return
  rekaman ??= fetch(rekamanAyam)
    .then((r) => r.arrayBuffer())
    .then((b) => ctx.decodeAudioData(b))
    .then((b) => (rekaman = b))
    .catch(() => (rekaman = undefined)) // jaringan putus: dicoba lagi saat ayam berikutnya bersuara
}
// jarak menentukan kerasnya, sisi (kiri negatif) menentukan arahnya.
export function ayam(jenis, jarak, sisi) {
  const keras = dengar(jenis === 'kokok' ? jarak * 0.6 : jarak) * (jenis === 'petok' ? 0.75 : 0.45)
  if (ctx?.state !== 'running' || keras < 0.01) return
  siapkanAyam()
  if (!rekaman?.duration) return
  const potongan = AYAM[jenis]
  const [mulai, lama] = potongan[Math.floor(Math.random() * potongan.length)]
  const arah = ctx.createStereoPanner()
  arah.pan.value = Math.max(-0.8, Math.min(0.8, sisi / 10))
  const amp = ctx.createGain()
  amp.gain.value = keras
  const suara = ctx.createBufferSource()
  suara.buffer = rekaman
  suara.playbackRate.value = 0.94 + Math.random() * 0.12 // tiap ayam sedikit berbeda
  suara.connect(amp).connect(arah).connect(ctx.destination)
  suara.start(0, mulai, lama)
}
