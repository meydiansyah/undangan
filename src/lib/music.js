// Musik latar lewat YouTube IFrame API. Dimuat hanya setelah tamu menekan "Buka Undangan".
import { musicYoutubeId } from './config.js'

let player = null
let loading = null

function loadApi() {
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
export function startMusic(host, onState) {
  loading ??= loadApi()
    .then(
      () =>
        new Promise((resolve) => {
          player = new window.YT.Player(host, {
            videoId: musicYoutubeId,
            width: 1,
            height: 1,
            playerVars: { autoplay: 1, loop: 1, playlist: musicYoutubeId, controls: 0, playsinline: 1 },
            events: {
              onReady: (e) => {
                onState('paused') // tombol baru muncul saat pemutar benar-benar siap
                e.target.playVideo()
                resolve()
              },
              onStateChange: (e) => {
                if (e.data === 1) onState('playing')
                else if (e.data === 2) onState('paused')
              },
              onError: () => onState('error'),
            },
          })
        }),
    )
    .catch(() => onState('error'))
  return loading
}

export function toggleMusic() {
  if (!player?.getPlayerState) return
  if (player.getPlayerState() === 1) player.pauseVideo()
  else player.playVideo()
}
