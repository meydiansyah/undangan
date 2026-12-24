// Musik latar lewat YouTube IFrame API. Pemutar disiapkan sejak halaman sampul,
// jadi saat tamu menekan "Buka Undangan" lagunya tinggal diputar.
import { musicYoutubeId } from './config.js'

let player = null
let ready = false
let wanted = false // tamu sudah menekan "Buka Undangan"

export function loadApi() {
  if (window.YT?.Player) return Promise.resolve()
  return new Promise((resolve, reject) => {
    const prev = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => {
      prev?.()
      resolve()
    }
    const s = document.createElement('script')
    s.src = 'https://www.youtube.com/iframe_api'
    s.onerror = reject
    document.head.append(s)
  })
}

// onState('playing' | 'paused' | 'error')
export function prepareMusic(host, onState) {
  loadApi()
    .then(() => {
      player = new window.YT.Player(host, {
        videoId: musicYoutubeId,
        width: 1,
        height: 1,
        playerVars: { loop: 1, playlist: musicYoutubeId, controls: 0, playsinline: 1 },
        events: {
          onReady: () => {
            ready = true
            onState('paused') // tombol baru muncul saat pemutar benar-benar siap
            if (wanted) player.playVideo()
          },
          onStateChange: (e) => {
            if (e.data === 1) onState('playing')
            else if (e.data === 2) onState('paused')
          },
          onError: () => onState('error'),
        },
      })
    })
    .catch(() => onState('error'))
}

// Dipanggil langsung dari klik tamu. Bila pemutar belum siap, lagu menyusul begitu siap.
export function playMusic() {
  wanted = true
  if (ready) player.playVideo()
}

export function toggleMusic() {
  if (!player?.getPlayerState) return
  if (player.getPlayerState() === 1) player.pauseVideo()
  else player.playVideo()
}
