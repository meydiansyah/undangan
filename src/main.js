import { mount } from 'svelte'
import { gsap } from 'gsap'
import './app.css'
import App from './App.svelte'

// Durasi animasi mengikuti waktu nyata, juga di perangkat lambat.
gsap.ticker.lagSmoothing(0)

// Di layar lebar, undangan selalu tampil versi HP: halaman yang sama dimuat di bingkai selebar HP.
// Di dalam bingkai (window.self !== window.top) aplikasi dipasang seperti biasa, jadi tidak berulang.
const desktop = window.self === window.top && matchMedia('(min-width: 640px)').matches

if (desktop) {
  document.documentElement.classList.add('bingkai-hp')
  const frame = document.createElement('iframe')
  frame.src = location.href
  frame.title = document.title
  frame.allow = 'autoplay; encrypted-media; fullscreen; clipboard-write'
  document.getElementById('app').append(frame)
} else {
  if (window.self !== window.top) document.documentElement.classList.add('dalam-bingkai')
  mount(App, { target: document.getElementById('app') })
}
