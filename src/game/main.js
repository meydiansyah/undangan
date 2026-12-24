import { mount } from 'svelte'
import '../app.css'
import Game from './Game.svelte'

const target = document.getElementById('app')
const opening = import('./world.js') // mulai mengunduh dunia 3D sebelum tombolnya digambar
opening.catch(() => {}) // kegagalannya ditangani di Game.svelte
target.textContent = ''
mount(Game, { target, props: { opening } })
