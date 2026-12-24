// Bunyi permainan: denting kecil buatan sendiri, dan musik adat dari YouTube.
import { loadApi } from '../lib/music.js'
import { volume } from './tata.js'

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
let level = volume(99) // mulai sayup, lalu naik sesuai jarak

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
export function pauseMusic() {
  wanted = false
  if (ready) player.pauseVideo()
}
// Musik mengecil saat tamu memainkan talempong, supaya nadanya tidak bertumpuk.
export const duck = (on) => (ducked = on)
// Dipanggil berkala dengan jarak ke pemusik. Volumenya bergeser perlahan, tidak melompat.
// ponytail: iPhone mengabaikan volume dari pemutar YouTube, jadi di sana kerasnya tetap. Perlu berkas audio sendiri untuk mengubahnya.
export function hear(distance) {
  const goal = ducked ? 8 : volume(distance)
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
export function wakeSound() {
  try {
    ctx ??= new AudioContext()
    ctx.resume()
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
