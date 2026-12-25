<script>
  import { guestName } from './lib/guest.js'
  import { prepareMusic, playMusic, toggleMusic } from './lib/music.js'
  import { inject } from '@vercel/analytics'
  import Cover from './lib/Cover.svelte'
  import Couple from './lib/Couple.svelte'
  import Verse from './lib/Verse.svelte'
  import Story from './lib/Story.svelte'
  import Gallery from './lib/Gallery.svelte'
  import Event from './lib/Event.svelte'
  import Location from './lib/Location.svelte'
  import Gift from './lib/Gift.svelte'
  import Closing from './lib/Closing.svelte'
  import Divider from './lib/Divider.svelte'
  import MusicButton from './lib/MusicButton.svelte'
  import Stage from './lib/Stage.svelte'
  import Bunga from './lib/Bunga.svelte'

  // Initialize Vercel Analytics
  inject({ mode: import.meta.env.DEV ? 'development' : 'production' })

  const guest = guestName()
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  document.title = `Undangan Pernikahan Nia & Riski untuk ${guest}`

  let ytWrap = $state()
  let opened = $state(false)
  let music = $state('off') // off | playing | paused | error

  $effect(() => {
    document.documentElement.classList.add('locked')
    scrollTo(0, 0)
  })

  $effect(() => {
    const host = document.createElement('div')
    ytWrap.append(host)
    prepareMusic(host, (s) => (music = s))
  })

  function open() {
    if (opened) return
    opened = true
    document.documentElement.classList.remove('locked')
    playMusic()
    // Bila YouTube tidak bisa dimuat (offline, diblokir), jangan tampilkan tombol yang tidak berfungsi.
    setTimeout(() => music === 'off' && (music = 'error'), 10000)
  }
</script>

<Stage {opened} {reduced} />
<Bunga />
<div class="yt" bind:this={ytWrap} aria-hidden="true"></div>

<main>
  <Cover {guest} {opened} {reduced} onopen={open} />
  <Couple />
  <Event />
  <Verse />
  <Story {reduced} />
  <Divider tone="maroon" />
  <Gallery />
  <Divider />
  <Location />
  <Gift />
  <Divider />
  <Closing />
</main>

{#if opened && (music === 'playing' || music === 'paused')}
  <MusicButton state={music} ontoggle={toggleMusic} />
{/if}

<style>
  .yt {
    position: fixed;
    left: -9999px;
    width: 1px;
    height: 1px;
    overflow: hidden;
  }
  main {
    position: relative;
    z-index: 1;
  }
</style>
