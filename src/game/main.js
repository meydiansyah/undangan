import { mount } from 'svelte'
import '../app.css'
import Game from './Game.svelte'

const target = document.getElementById('app')
const opening = import('./world.js') // mulai mengunduh dunia 3D sebelum tombolnya digambar
opening.catch(() => {}) // kegagalannya ditangani di Game.svelte
const { gerbang } = window
gerbang.tahap(2, 'Mengunduh pelataran')
setTimeout(() => gerbang.tahap(3), 1200) // lama unduhan tidak terbaca dari import(), jadi dua kuntum ini mengikuti waktu
setTimeout(() => gerbang.tahap(4), 3500)
mount(Game, { target, props: { opening } })
