<script>
  import { gsap } from 'gsap'
  import { couple, events } from './config.js'
  import { KAWUNG_CSS, PUCUK_REBUNG_CSS, SONGKET_CSS } from './ornaments.js'
  import Siluet from './Siluet.svelte'

  let { guest, opened, reduced, onopen } = $props()

  let left = $state()
  let right = $state()
  let gone = $state(false)

  // Tirai kelir terbelah saat undangan dibuka.
  $effect(() => {
    if (!opened || gone) return
    if (reduced || !left) {
      gone = true
      return
    }
    const tl = gsap.timeline({ onComplete: () => (gone = true) })
    tl.to(left, { xPercent: -102, duration: 1.8, ease: 'power3.inOut' }, 0)
    tl.to(right, { xPercent: 102, duration: 1.8, ease: 'power3.inOut' }, 0)
    return () => tl.kill()
  })
</script>

<section class="cover" class:closed={!opened} id="sampul" aria-label="Sampul undangan">
  {#if !gone}
    <div class="tirai l" bind:this={left} aria-hidden="true" style:--kawung={KAWUNG_CSS} style:--songket={SONGKET_CSS}>
      <i style:background-image={PUCUK_REBUNG_CSS}></i>
    </div>
    <div class="tirai r" bind:this={right} aria-hidden="true" style:--kawung={KAWUNG_CSS} style:--songket={SONGKET_CSS}>
      <i style:background-image={PUCUK_REBUNG_CSS}></i>
    </div>
  {/if}

  <div class="latar" class:up={opened || reduced} aria-hidden="true">
    <div class="besar"><Siluet kind="rumah" /></div>
    <div class="kecil"><Siluet kind="rangkiang" /></div>
  </div>
  <div class="slot">
  <div class="plate">
    <p class="we display">Undangan Pernikahan</p>
    <h1 class="script names">
      <span>{couple.bride}</span>
      <span class="amp" aria-hidden="true">&amp;</span>
      <span class="sr">dan</span>
      <span>{couple.groom}</span>
    </h1>
    <p class="date">{events.akad.day}, {events.akad.date} {events.akad.month}</p>
    <p class="line">{couple.coverLine}</p>

    <div class="guest">
      <span>Kepada Yth.</span>
      <strong class="display">{guest}</strong>
    </div>

    <div class="cta">
      {#if !opened}
        <button class="btn" type="button" onclick={onopen}>Buka Undangan</button>
      {:else}
        <a class="btn ghost" href="#mempelai">Lihat undangan</a>
      {/if}
    </div>

  </div>
  </div>
</section>

<style>
  .cover {
    position: relative;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    overflow: hidden;
  }

  /* Selama terkunci, halaman tidak bisa di-scroll. Panel yang lebih tinggi dari layar HP
     harus bisa di-scroll sendiri, kalau tidak tombol "Buka Undangan" tidak terjangkau. */
  .cover.closed {
    height: 100dvh;
  }
  .slot {
    position: relative;
    z-index: 2;
    width: 100%;
    display: flex;
    justify-content: center;
    /* Panel sampul boleh lebih lebar dari konten section lain: jarak tepinya lebih kecil dari --pad. */
    padding: 3rem clamp(0.9rem, 4.5vw, 2.5rem) 4rem;
  }
  .cover:not(.closed) .slot {
    /* Ruang di bawah panel untuk rumah gadang dan rangkiang: setinggi rumah (40% lebar wadah)
       ditambah jarak dari panel, jadi tidak ada yang bertumpuk. */
    padding-bottom: calc(min(100vw, 760px) * 0.4 + 4rem);
  }
  .closed .slot {
    height: 100%;
    overflow-y: auto;
    overscroll-behavior: contain;
  }
  .plate {
    margin-block: auto;
  }
  .cta {
    display: grid;
    justify-items: center;
    width: 100%;
  }
  /* Di layar pendek tombol menempel di bawah layar, tanpa harus menggeser dulu.
     Latarnya memudar ke warna panel agar teks yang bergulir di bawahnya tidak bertabrakan. */
  .closed .slot {
    padding-bottom: 0;
  }
  .closed .cta {
    position: sticky;
    bottom: 0;
    z-index: 3;
    padding-block: 2.5rem 1.5rem;
    margin-block: -1.5rem -1rem;
    background: linear-gradient(to top, var(--plate) 65%, transparent);
  }

  /* Aksen: satu rumah gadang besar dan satu rangkiang kecil, berdiri di ruang kosong di bawah panel.
     Isi senada dengan marun, tepi emas tipis. Naik saat tirai terbelah. */
  .latar {
    position: absolute;
    bottom: 0;
    left: 50%;
    z-index: 1;
    width: min(100%, 760px);
    height: 100%;
    translate: -50% 0;
    --tone: #2a0707;
    opacity: 0;
  }
  .latar > div {
    position: absolute;
    bottom: 0;
    translate: 0 12%;
  }
  .besar {
    right: 7%;
    width: 62%;
  }
  .kecil {
    left: 9%;
    width: 15%;
  }
  .latar.up {
    opacity: 1;
    transition: opacity 1.8s ease 0.4s;
  }
  .latar.up > div {
    translate: 0;
    transition: translate 2.2s cubic-bezier(0.22, 1, 0.36, 1) 0.4s;
  }
  .latar.up .kecil {
    transition-delay: 0.7s;
  }

  .tirai {
    position: absolute;
    top: 0;
    bottom: 0;
    width: 50.6%;
    z-index: 1;
    background-color: var(--maroon);
    background-image: var(--songket), var(--songket), var(--kawung);
    background-repeat: repeat-x, repeat-x, repeat;
    background-position: 0 4%, 0 94%, 0 0;
    will-change: transform;
  }
  .tirai.l {
    left: 0;
    border-right: 1px solid color-mix(in srgb, var(--gold) 40%, transparent);
  }
  .tirai.r {
    right: 0;
    border-left: 1px solid color-mix(in srgb, var(--gold) 40%, transparent);
  }
  .tirai i {
    position: absolute;
    inset: auto 0 0 0;
    height: 24px;
    background-repeat: repeat-x;
    background-size: 28px 24px;
  }

  /* Panel lengkung: latar marun pekat supaya teks tidak bergantung pada kelir 3D di belakangnya. */
  .plate {
    position: relative;
    width: min(100%, 34rem);
    display: grid;
    justify-items: center;
    gap: 1rem;
    padding: 7rem clamp(1.5rem, 7vw, 3rem) 7.5rem;
    text-align: center;
    --plate: color-mix(in srgb, var(--maroon) 94%, black);
    background: var(--plate);
    border: 1px solid color-mix(in srgb, var(--gold) 70%, transparent);
    border-radius: 16rem 16rem 0.4rem 0.4rem;
    outline: 1px solid color-mix(in srgb, var(--gold) 35%, transparent);
    outline-offset: 6px;
  }

  .we {
    font-family: var(--display);
    font-style: italic;
    font-size: clamp(1.15rem, 5.4vw, 1.4rem);
    font-weight: 500;
    white-space: nowrap;
    color: var(--gold);
  }

  .names {
    display: grid;
    justify-items: center;
    gap: 0.15rem;
    font-size: clamp(3.9rem, 19vw, 6.4rem);
    line-height: 1.1;
  }
  .amp {
    font-family: var(--display);
    font-style: italic;
    font-size: 0.62em;
    color: var(--gold);
  }
  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }

  .date {
    font-family: var(--display);
    font-weight: 600;
    font-size: clamp(1.2rem, 5.4vw, 1.45rem);
    white-space: nowrap;
    letter-spacing: 0.01em;
  }
  .line {
    max-width: 24rem;
    font-size: 0.98rem;
  }

  .guest {
    display: grid;
    gap: 0.15rem;
    width: min(100%, 20rem);
    margin-block: 0.4rem 0.6rem;
    padding-block: 0.9rem;
    border-block: 1px solid color-mix(in srgb, var(--gold) 55%, transparent);
  }
  .guest span {
    font-size: 0.95rem;
  }
  .guest strong {
    font-size: clamp(1.8rem, 7vw, 2.3rem);
    font-weight: 600;
    font-style: italic;
    overflow-wrap: anywhere;
  }
</style>
