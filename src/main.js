import { mount } from 'svelte'
import { gsap } from 'gsap'
import './app.css'
import App from './App.svelte'

// Durasi animasi mengikuti waktu nyata, juga di perangkat lambat.
gsap.ticker.lagSmoothing(0)

export default mount(App, { target: document.getElementById('app') })
