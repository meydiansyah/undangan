<script>
  import { tick } from 'svelte'
  import { couple, events, gift } from '../lib/config.js'
  import { guestName } from '../lib/guest.js'
  import MusicButton from '../lib/MusicButton.svelte'
  import { PLACES, ADAT, SHOTS, CHARACTERS, MELATI } from './tata.js'
  import { naskah } from './naskah.js'
  import { wakeSound, ting, playMusic, pauseMusic, setTune, duck, LAGU } from './sound.js'

  // Dunia 3D diunduh sambil tamu memilih karakter.
  let { opening } = $props()

  const guest = guestName()
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const classic = `/${location.search}` // ?kpd= ikut terbawa
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${events.coords.join(',')}`

  let canvas = $state()
  let menu = $state()
  let world = $state.raw(null)
  let failed = $state('') // 'jaringan' atau '3d'
  let waiting = $state(false) // sudah menekan mulai, dunia belum siap
  let ytWrap = $state()
  let playing = $state(false)
  // ?adat=jawa di tautan menentukan tema awal; tamu tetap bisa menggantinya.
  const asked = new URLSearchParams(location.search).get('adat')
  let adat = $state(ADAT.some((a) => a.id === asked) ? asked : 'minang')
  const FIRST = { minang: 0, jawa: 2 } // karakter awal tiap adat: Uda, Mas
  let chosen = $state(FIRST[asked] ?? 0)
  let near = $state(null)
  let spot = $state(null) // tempat berkegiatan khusus: foto, musik, tari
  let open = $state(null) // id tempat yang sedang didekati kamera
  let part = $state(0) // bagian ke berapa dari tempat itu
  let rowHeight = $state(0)
  let main = $state() // tombol utama saat kamera mendekat
  let print = $state('') // foto bersama mempelai
  let flash = $state(false)
  let pads = $state(false)
  let visited = $state([])
  let melati = $state(0)
  let toast = $state('')
  let toastTimer
  let celebrated = false
  let music = $state('off') // off, playing, paused
  let status = $state('')
  let knob = $state({ x: 0, y: 0 })

  const title = $derived(open === 'foto' ? 'Foto bersama' : PLACES.find((p) => p.id === open)?.name)
  const parts = $derived(open ? SHOTS[open].length : 0)
  const next = $derived(PLACES.find((p) => !visited.includes(p.id)))

  $effect(() => {
    let alive = true
    opening
      .then(async ({ createWorld }) => {
        if (!alive) return
        try {
          const made = createWorld(canvas, {
            reduced,
            guest,
            onNear: (p) => (near = p),
            onSpot: (id) => {
              spot = id
              if (id !== 'musik') pads = false
            },
            onPhoto: (i) => read('galeri', i),
            onMelati: collected,
            sound: ting,
          })
          await made.ready
          if (!alive) return made.dispose()
          made.choose(chosen)
          made.setAdat(adat)
          world = made
        } catch {
          failed = '3d'
          return
        }
        if (waiting) start()
        world.furnish().then(keep)
      })
      .catch(() => (failed = 'jaringan'))
    return () => {
      alive = false
      world?.dispose()
    }
  })

  // Semua yang sudah terunduh disimpan, supaya kunjungan berikutnya tidak bergantung pada jaringan.
  async function keep() {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
    try {
      await navigator.serviceWorker.register('/game/sw.js')
      const cache = await caches.open('game')
      const used = performance.getEntriesByType('resource').map((r) => r.name).filter((u) => u.startsWith(`${location.origin}/`) && !u.endsWith('/sw.js'))
      // Berkas dari versi lama dibuang.
      for (const old of await cache.keys()) if (old.url.includes('/assets/') && !used.includes(old.url)) await cache.delete(old)
      for (const url of ['/game/', ...used]) if (!(await cache.match(url))) await cache.add(url).catch(() => {})
    } catch {
      // Penyimpanan ditolak: undangan tetap jalan lewat jaringan.
    }
  }

  // Kamera mengikuti bagian yang sedang dibaca.
  $effect(() => {
    if (open) world.focus(open, part, rowHeight + 24)
  })

  function setAdat(id) {
    adat = id
    setTune(id)
    world?.setAdat(id)
    if (!playing) choose(FIRST[id])
  }
  function choose(i) {
    chosen = i
    world?.choose(i)
  }
  const turn = (d) => choose((chosen + d + CHARACTERS.length) % CHARACTERS.length)
  // Jaringan sangat lambat atau hemat data: musik menunggu tombolnya ditekan.
  const thrifty = navigator.connection?.saveData || /2g/.test(navigator.connection?.effectiveType)
  function start() {
    wakeSound()
    if (!world) return (waiting = true)
    waiting = false
    playing = true
    world.start()
    if (thrifty) music = 'paused'
    else startMusic()
    canvas.focus()
  }
  function startMusic() {
    let host = ytWrap.firstChild
    if (!host) ytWrap.append((host = document.createElement('div')))
    playMusic(host, (state) => (music = state))
  }
  $effect(() => {
    duck(pads)
  })

  function tell(text) {
    toast = text
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => (toast = ''), 4500)
  }
  function collected(n) {
    melati = n
    if (n === MELATI) {
      tell('Semua melati terkumpul. Lihat ke langit!')
      world.fireworks()
    } else if (n === 1) tell(`Melati pertama! Cari ${MELATI - 1} lagi di pelataran.`)
  }

  const toggleMusic = () => (music === 'playing' ? pauseMusic() : startMusic())
  // Tab disembunyikan: musik ikut diam, lalu berlanjut saat kembali.
  let resume = false
  function hidden() {
    if (document.hidden) {
      resume = music === 'playing'
      pauseMusic()
    } else if (resume) startMusic()
  }

  async function approach(id, at = 0) {
    open = id
    part = at
    status = ''
    pads = false
    knob = { x: 0, y: 0 }
    await tick()
    main?.focus()
  }
  function read(id, at) {
    world.visit(id)
    if (!visited.includes(id)) visited.push(id)
    approach(id, at)
  }
  function leave() {
    open = null
    world.focus(null)
    canvas.focus()
    if (!celebrated && visited.length === PLACES.length) {
      celebrated = true
      tell('Semua tempat sudah dikunjungi. Terima kasih!')
      world.fireworks()
    }
  }
  function turnTo(i) {
    part = i
    status = ''
  }
  const forward = () => (part < parts - 1 ? turnTo(part + 1) : leave())
  const back = () => part && turnTo(part - 1)

  // Sentuhan pada dunia: berjalan atau menyapa. Di galeri: ketuk foto untuk mendekat, ketuk lagi untuk mundur, geser untuk melihat sisi lain.
  let touch = null
  function press(e) {
    if (!open) return world?.tap(e.clientX, e.clientY)
    touch = { x: e.clientX, y: e.clientY, last: e.clientX }
  }
  function drag(e) {
    if (!open) {
      canvas.style.cursor = ''
      if (e.buttons) world?.tap(e.clientX, e.clientY, true)
    } else if (open === 'galeri') {
      if (touch) {
        world.pan(e.clientX - touch.last)
        touch.last = e.clientX
      } else canvas.style.cursor = world.photoAt(e.clientX, e.clientY) ? 'pointer' : ''
    }
  }
  function lift(e) {
    if (touch && open === 'galeri' && Math.hypot(e.clientX - touch.x, e.clientY - touch.y) < 10) {
      const hit = world.photoAt(e.clientX, e.clientY)
      turnTo(hit === part ? 0 : hit)
    }
    touch = null
  }

  // Kegiatan di tempat khusus.
  const DEEDS = { foto: 'Foto', musik: 'Main musik', tari: 'Menari' }
  let danced = false
  function deed() {
    if (spot === 'musik') pads = true
    else if (spot === 'tari') {
      world.dance()
      if (!danced) tell('Tamu di sekitar ikut menari. Berjalanlah untuk berhenti.')
      danced = true
    } else if (spot === 'foto') {
      print = ''
      approach('foto')
      setTimeout(() => {
        if (open !== 'foto') return
        print = world.photograph(`${guest} bersama kedua mempelai`)
        flash = true
        ting(7)
        setTimeout(() => (flash = false), 60)
      }, 1300)
    }
  }

  function goTo(id) {
    menu.close()
    world.pause(false)
    world.jump(id)
    canvas.focus()
  }
  function openMenu() {
    world.pause(true)
    menu.showModal()
  }

  async function copy(acc) {
    try {
      await navigator.clipboard.writeText(acc.number)
      status = 'Nomor tersalin'
    } catch {
      status = `Salin manual: ${acc.number}`
    }
  }

  const KEYS = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' }
  function keydown(e) {
    if (!playing || menu?.open) return
    if (open) {
      if (e.code === 'Escape') leave()
      else if (e.code === 'ArrowRight') forward()
      else if (e.code === 'ArrowLeft') back()
      return
    }
    if (KEYS[e.code]) {
      e.preventDefault()
      world.keys.add(KEYS[e.code])
    } else if (e.repeat) return
    else if (e.code === 'KeyE' && near) read(near.id)
    else if (e.code === 'KeyQ') world.greet()
    else if (e.code === 'KeyF' && spot) deed()
    else if (e.code === 'Escape') pads = false
    else if (pads && /^Digit[1-5]$/.test(e.code)) world.strike(+e.code.at(-1) - 1)
    else if (e.code === 'Space' && e.target.tagName !== 'BUTTON') {
      e.preventDefault()
      world.leap()
    }
  }
  const keyup = (e) => world?.keys.delete(KEYS[e.code])

  // Tuas arah: jarak dari pusat menentukan laju.
  function stick(e) {
    if (e.type === 'pointerdown') e.currentTarget.setPointerCapture(e.pointerId)
    else if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
    const r = e.currentTarget.getBoundingClientRect()
    let x = (e.clientX - r.left - r.width / 2) / (r.width / 2)
    let y = (e.clientY - r.top - r.height / 2) / (r.height / 2)
    const len = Math.hypot(x, y)
    if (len > 1) [x, y] = [x / len, y / len]
    knob = { x, y }
    Object.assign(world.input, knob)
  }
  function release() {
    knob = { x: 0, y: 0 }
    Object.assign(world.input, knob)
  }
</script>

<svelte:window onkeydown={keydown} onkeyup={keyup} onblur={() => world?.keys.clear()} />
<svelte:document onvisibilitychange={hidden} />

<canvas
  bind:this={canvas}
  tabindex="0"
  aria-label="Pelataran pernikahan. Gunakan tombol panah atau WASD untuk berjalan, tombol E untuk membuka tempat terdekat, spasi untuk melompat, Q untuk memberi salam, dan F untuk berfoto, bermain musik, atau menari."
  onpointerdown={press}
  onpointermove={drag}
  onpointerup={lift}
  onpointercancel={() => (touch = null)}
></canvas>

{#snippet adatPicker()}
  <div class="adat" role="group" aria-label="Tema adat">
    <span>Tema adat</span>
    {#each ADAT as a}
      <button type="button" class:on={adat === a.id} aria-pressed={adat === a.id} onclick={() => setAdat(a.id)}>{a.name}</button>
    {/each}
  </div>
{/snippet}

{#if failed}
  <main class="card fail">
    {#if failed === 'jaringan'}
      <p>Jaringan terputus saat menyiapkan pelataran.</p>
      <button class="go" type="button" onclick={() => location.reload()}>Coba lagi</button>
    {:else}
      <p>Perangkat ini tidak bisa menampilkan dunia 3D.</p>
    {/if}
    <a class="go" href={classic}>Buka undangan biasa</a>
  </main>
{:else if !playing}
  <header class="intro">
    <h1 class="script">{couple.bride} &amp; {couple.groom}</h1>
    <p>Kepada Yth. <b>{guest}</b></p>
  </header>
  <div class="card select">
    {@render adatPicker()}
    <div class="picker">
      <button class="round" type="button" onclick={() => turn(-1)} aria-label="Karakter sebelumnya">‹</button>
      <div aria-live="polite">
        <b class="display">{CHARACTERS[chosen].name}</b>
        <span>{CHARACTERS[chosen].note}</span>
      </div>
      <button class="round" type="button" onclick={() => turn(1)} aria-label="Karakter berikutnya">›</button>
    </div>
    <div class="dots">
      {#each CHARACTERS as c, i}
        <button type="button" class:on={chosen === i} aria-label={c.name} aria-pressed={chosen === i} onclick={() => choose(i)}></button>
      {/each}
    </div>
    <button class="go" type="button" disabled={waiting} onclick={start}>
      {waiting ? 'Menyiapkan pelataran…' : 'Mulai jalan-jalan'}
    </button>
    <a href={classic}>Buka undangan biasa</a>
  </div>
{:else if !open}
  <div class="hud">
    <button class="chip" type="button" onclick={openMenu} aria-label="Daftar tempat, {visited.length} dari {PLACES.length} sudah dibuka">
      <span class="row">
        <span class="goal">{next ? next.name : 'Semua dikunjungi'}</span>
        <b>{visited.length}/{PLACES.length}</b>
      </span>
      <span class="stamps" aria-hidden="true">
        {#each PLACES as p}<i class:on={visited.includes(p.id)}></i>{/each}
      </span>
    </button>
    <p class="melati">Melati <b>{melati}/{MELATI}</b></p>
  </div>
  {#if pads}
    <div class="pads" role="group" aria-label={adat === 'jawa' ? 'Bonang' : 'Talempong'}>
      {#each [1, 2, 3, 4, 5] as n, i}
        <button type="button" onpointerdown={() => world.strike(i)} onkeydown={(e) => e.key === 'Enter' && world.strike(i)}>{n}</button>
      {/each}
      <button class="go" type="button" onclick={() => (pads = false)}>Selesai bermain</button>
    </div>
  {:else}
  <div class="acts">
    {#if spot}<button class="deed" type="button" onclick={deed}>{DEEDS[spot]}</button>{/if}
    <button type="button" onclick={() => world.greet()}>Salam</button>
    <button type="button" onclick={() => world.leap()}>Lompat</button>
  </div>
  {/if}

  {#if !pads}
  <div
    class="stick"
    role="presentation"
    onpointerdown={stick}
    onpointermove={stick}
    onpointerup={release}
    onpointercancel={release}
    onlostpointercapture={release}
  >
    <i style:translate="{knob.x * 34}px {knob.y * 34}px"></i>
  </div>

  <div class="prompt" aria-live="polite">
    {#if near}
      <button class="go" type="button" onclick={() => read(near.id)}>Buka {near.name}</button>
    {:else if visited.length === 0}
      <p class="hint">Geser tuas untuk berjalan. Ketuk orang untuk menyapa.</p>
    {/if}
  </div>
  {/if}
{/if}
{#if playing}
  {#if music === 'playing' || music === 'paused'}<MusicButton state={music} ontoggle={toggleMusic} />{/if}
  <p class="toast" class:show={toast && !open} role="status">{toast}</p>
{/if}
<div class="yt" bind:this={ytWrap} aria-hidden="true"></div>
<div class="flash" class:on={flash} aria-hidden="true"></div>

<dialog bind:this={menu} class="sheet" aria-label="Daftar tempat" onclose={() => world.pause(false)}>
  <h2 class="display">Daftar tempat</h2>
  {@render adatPicker()}
  <ul class="places">
    {#each PLACES as p}
      <li>
        <button type="button" onclick={() => goTo(p.id)}>
          <span>{p.name}</span>
          <small>{visited.includes(p.id) ? 'Sudah dibuka' : 'Belum'}</small>
        </button>
      </li>
    {/each}
  </ul>
  <p class="credit">Musik: <a href="https://www.youtube.com/watch?v={LAGU[adat].id}" target="_blank" rel="noopener noreferrer">{LAGU[adat].judul}</a>, {LAGU[adat].oleh}</p>
  <a href={classic}>Buka undangan biasa</a>
  <button class="go" type="button" onclick={() => menu.close()}>Tutup</button>
</dialog>

<!-- Naskahnya tertulis di papan 3D. Di sini hanya tombol, dan salinan teks untuk pembaca layar. -->
{#if open}
  <div class="sr" aria-live="polite">
    {title}.
    {#each naskah(open, part, guest) as [gaya, text]}<p lang={gaya === 'arab' ? 'ar' : 'id'}>{text}</p>{/each}
    {status}
  </div>
  <div class="steer" role="group" aria-label={title} bind:clientHeight={rowHeight}>
    {#if open === 'lokasi'}
      <a class="go gold" href={directions} target="_blank" rel="noopener noreferrer">Petunjuk arah</a>
    {:else if open === 'hadiah' && part}
      <button class="go gold" type="button" onclick={() => copy(gift.accounts[part - 1])}>{status || 'Salin nomor'}</button>
    {:else if open === 'foto' && print}
      <a class="go gold" href={print} download="foto-bersama-nia-riski.jpg">Simpan foto</a>
    {/if}
    {#if open === 'galeri'}
      {#if part}
        <button class="round" type="button" onclick={back} aria-label="Foto sebelumnya">‹</button>
        <button class="go gold" type="button" onclick={() => turnTo(0)}>Lihat semua</button>
        <button class="round" type="button" onclick={() => turnTo((part % (parts - 1)) + 1)} aria-label="Foto berikutnya">›</button>
      {:else}
        <p class="hint">Ketuk foto, atau geser dindingnya.</p>
      {/if}
    {:else if parts > 1}
      <button class="round" type="button" onclick={back} disabled={!part} aria-label="Sebelumnya">‹</button>
    {/if}
    <button class="go" type="button" bind:this={main} onclick={open === 'galeri' ? leave : forward}>{open !== 'galeri' && part < parts - 1 ? `Berikutnya ${part + 1}/${parts}` : 'Lanjut berjalan'}</button>
    {#if open !== 'galeri' && part < parts - 1}
      <button class="round" type="button" onclick={leave} aria-label="Selesai dan kembali berjalan">×</button>
    {/if}
  </div>
{/if}

<style>
  /* Kertas undangan yang terang di atas dunia yang terang: gading, marun, emas, garis tepi cokelat. */
  :global(html, body) {
    overflow: hidden;
    overscroll-behavior: none;
  }
  canvas {
    position: fixed;
    inset: 0;
    width: 100%;
    height: 100dvh;
    touch-action: none;
  }
  canvas:focus-visible {
    outline: 3px solid #5a1216;
    outline-offset: -5px;
  }
  button,
  a {
    -webkit-tap-highlight-color: transparent;
  }
  button:focus-visible,
  a:focus-visible {
    outline: 3px solid #5a1216;
    outline-offset: 3px;
  }

  .intro {
    position: fixed;
    inset: max(1rem, env(safe-area-inset-top)) 1rem auto;
    text-align: center;
    color: #5a1216;
    pointer-events: none;
    width: fit-content;
    margin: 0 auto;
    padding: 0.2rem 1.4rem 0.6rem;
    border: 3px solid #8a4a2b;
    border-radius: 22px;
    background: #fff3d9;
  }
  .intro h1 {
    font-size: clamp(2.6rem, 11vw, 3.8rem);
  }

  .card,
  .sheet {
    background: #fff3d9;
    color: #43120f;
    border: 3px solid #8a4a2b;
  }
  .card {
    position: fixed;
    inset: auto 0.75rem max(0.75rem, env(safe-area-inset-bottom));
    margin: 0 auto;
    max-width: 24rem;
    display: grid;
    justify-items: center;
    gap: 0.55rem;
    padding: 0.9rem 1rem;
    border-radius: 22px;
    box-shadow: 0 6px 0 rgb(90 40 20 / 0.35);
    text-align: center;
  }
  .fail {
    top: 0.75rem;
    align-content: center;
  }
  .adat {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.92rem;
  }
  .adat span {
    margin-right: 0.3rem;
  }
  .adat button {
    min-height: 44px;
    padding: 0 1.1rem;
    border: 2px solid #8a4a2b;
    border-radius: 12px;
    background: none;
    color: #43120f;
    font: 600 0.98rem var(--body);
    cursor: pointer;
  }
  .adat button.on {
    background: #8a4a2b;
    color: #fff3d9;
  }
  .picker {
    display: grid;
    grid-template-columns: auto 1fr auto;
    align-items: center;
    gap: 0.5rem;
    width: 100%;
  }
  .picker b {
    display: block;
    font-size: 2rem;
    font-weight: 700;
    color: #b3262b;
  }
  .picker span {
    display: block;
    font-size: 0.85rem;
    line-height: 1.35;
  }
  .round {
    width: 48px;
    height: 48px;
    border: 2px solid #8a4a2b;
    border-radius: 50%;
    background: #f2bb45;
    color: #43120f;
    font: 600 1.7rem/1 var(--body);
    cursor: pointer;
  }
  .dots {
    display: flex;
  }
  .dots button {
    width: 32px;
    height: 24px;
    border: 0;
    padding: 0;
    background: radial-gradient(circle, #d9b98a 5px, transparent 6px);
    cursor: pointer;
  }
  .dots button.on {
    background: radial-gradient(circle, #b3262b 7px, transparent 8px);
  }
  .card a,
  .sheet a:not(.go) {
    color: #8c1f1f;
    font-size: 0.92rem;
  }

  .go {
    display: inline-flex;
    justify-content: center;
    align-items: center;
    min-height: 50px;
    padding: 0.5rem 1.8rem;
    border: 2px solid #5a1216;
    border-radius: 999px;
    background: #b3262b;
    color: #fff3d9;
    box-shadow: 0 4px 0 #5a1216;
    font: 600 1.02rem var(--body);
    text-decoration: none;
    cursor: pointer;
  }
  .go:active {
    translate: 0 3px;
    box-shadow: 0 1px 0 #5a1216;
  }
  .go:disabled {
    opacity: 0.7;
    cursor: wait;
  }

  .hud {
    position: fixed;
    top: max(0.8rem, env(safe-area-inset-top));
    left: 0.8rem;
    width: min(13.5rem, 100% - 5.6rem);
  }
  .chip {
    display: grid;
    gap: 0.45rem;
    width: 100%;
    min-height: 52px;
    padding: 0.5rem 0.8rem 0.6rem;
    border: 2px solid #8a4a2b;
    border-radius: 16px;
    background: rgb(255 243 217 / 0.94);
    color: #43120f;
    font: 600 0.95rem var(--body);
    text-align: left;
    box-shadow: 0 3px 0 rgb(90 40 20 / 0.3);
    cursor: pointer;
  }
  .row {
    display: flex;
    justify-content: space-between;
    gap: 0.6rem;
    line-height: 1.2;
  }
  .row b {
    color: #b3262b;
  }
  .stamps {
    display: grid;
    grid-template-columns: repeat(9, 1fr);
    gap: 3px;
  }
  .stamps i {
    height: 6px;
    border-radius: 3px;
    background: #e3c89a;
    transition: background 0.4s;
  }
  .stamps i.on {
    background: #b3262b;
  }

  .melati {
    width: fit-content;
    margin-top: 0.4rem;
    padding: 0.2rem 0.75rem;
    border: 2px solid #8a4a2b;
    border-radius: 12px;
    background: rgb(255 243 217 / 0.94);
    color: #43120f;
    font-size: 0.88rem;
  }
  .toast {
    position: fixed;
    top: calc(max(0.8rem, env(safe-area-inset-top)) + 7rem);
    left: 50%;
    width: max-content;
    max-width: calc(100% - 2rem);
    padding: 0.6rem 1.1rem;
    border-radius: 14px;
    background: #5a1216;
    color: #fff3d9;
    text-align: center;
    translate: -50% -0.6rem;
    opacity: 0;
    pointer-events: none;
    transition: 0.25s;
  }
  .toast.show {
    translate: -50% 0;
    opacity: 1;
  }
  .acts {
    position: fixed;
    right: 1rem;
    bottom: calc(max(2.3rem, env(safe-area-inset-bottom)) + 4.6rem);
    display: grid;
    gap: 0.55rem;
  }
  .acts button {
    width: 68px;
    height: 68px;
    border: 2px solid #5a1216;
    border-radius: 50%;
    background: #f2bb45;
    color: #43120f;
    font: 600 0.88rem var(--body);
    box-shadow: 0 3px 0 #8a4a2b;
    touch-action: manipulation;
    cursor: pointer;
  }
  .acts button:active {
    translate: 0 2px;
    box-shadow: 0 1px 0 #8a4a2b;
  }
  :global(body button.music.music) {
    border: 2px solid #8a4a2b;
    background: #fff3d9;
    color: #5a1216;
  }
  .acts .deed {
    background: #b3262b;
    color: #fff3d9;
    line-height: 1.1;
    animation: pop 0.28s cubic-bezier(0.2, 1.4, 0.4, 1);
  }
  .pads {
    position: fixed;
    inset: auto 0 max(1.4rem, env(safe-area-inset-bottom));
    width: min(100% - 1.5rem, 25rem);
    margin: 0 auto;
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 0.6rem;
  }
  .pads button:not(.go) {
    aspect-ratio: 1;
    border: 3px solid #8a5a1e;
    border-radius: 50%;
    background: radial-gradient(circle, #ffe9a8 0 26%, #c98f2c 27% 31%, #f2bb45 32%);
    color: #5a1216;
    font: 700 1.1rem var(--body);
    box-shadow: 0 4px 0 #8a5a1e;
    touch-action: manipulation;
    user-select: none;
    cursor: pointer;
  }
  .pads button:not(.go):active {
    translate: 0 3px;
    box-shadow: 0 1px 0 #8a5a1e;
  }
  .pads .go {
    grid-column: 1 / -1;
    justify-self: center;
  }
  .flash {
    position: fixed;
    inset: 0;
    background: #fff;
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.6s;
  }
  .flash.on {
    opacity: 1;
    transition: none;
  }

  .yt {
    position: fixed;
    left: -9999px;
    width: 200px;
    height: 200px;
  }
  .credit {
    margin: 0 0 0.6rem;
    font-size: 0.85rem;
  }
  .sr {
    position: fixed;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  .steer {
    position: fixed;
    inset: auto 0 max(1rem, env(safe-area-inset-bottom));
    width: fit-content;
    max-width: calc(100% - 1rem);
    margin: 0 auto;
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    align-items: center;
    gap: 0.7rem;
    padding-bottom: 4px;
    animation: rise 0.45s ease-out;
  }
  .steer .go {
    padding-inline: 1.4rem;
  }
  .steer .gold {
    background: #f2bb45;
    color: #43120f;
  }
  .steer .hint {
    text-align: center;
  }
  .steer .round {
    background: #fff3d9;
  }
  .steer .round:disabled {
    opacity: 0.5;
    cursor: default;
  }
  .stick {
    position: fixed;
    left: 1.1rem;
    bottom: max(1.2rem, env(safe-area-inset-bottom));
    width: 112px;
    height: 112px;
    display: grid;
    place-items: center;
    border: 2px solid rgb(138 74 43 / 0.7);
    border-radius: 50%;
    background: rgb(255 243 217 / 0.55);
    touch-action: none;
  }
  .stick i {
    width: 50px;
    height: 50px;
    border: 2px solid #5a1216;
    border-radius: 50%;
    background: #f2bb45;
  }
  .prompt {
    position: fixed;
    right: 1rem;
    left: calc(112px + 1.8rem);
    bottom: max(2.3rem, env(safe-area-inset-bottom));
    display: flex;
    justify-content: flex-end;
    pointer-events: none;
  }
  .prompt > * {
    pointer-events: auto;
    animation: pop 0.28s cubic-bezier(0.2, 1.4, 0.4, 1);
  }
  @keyframes pop {
    from {
      scale: 0.7;
      opacity: 0;
    }
  }
  .hint {
    padding: 0.5rem 0.8rem;
    border-radius: 14px;
    background: #fff3d9;
    color: #43120f;
    font-size: 0.88rem;
    text-align: right;
  }

  .sheet {
    width: min(100% - 1.5rem, 30rem);
    max-height: 82dvh;
    padding: 1.3rem 1.2rem;
    border-radius: 24px;
    text-align: center;
  }
  .sheet[open] {
    display: grid;
    gap: 1rem;
    justify-items: center;
  }
  .sheet[open] {
    animation: rise 0.3s ease-out;
  }
  @keyframes rise {
    from {
      translate: 0 1.5rem;
      opacity: 0;
    }
  }
  .sheet::backdrop {
    background: rgb(67 18 15 / 0.35);
  }
  .sheet h2 {
    font-size: 2.3rem;
    color: #b3262b;
  }
  .places {
    list-style: none;
    margin: 0;
    padding: 0;
    width: 100%;
  }
  .places button {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
    min-height: 46px;
    padding: 0 0.4rem;
    border: 0;
    border-bottom: 1px solid #d9b98a;
    background: none;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  .places small {
    color: #8a4a2b;
  }
</style>
