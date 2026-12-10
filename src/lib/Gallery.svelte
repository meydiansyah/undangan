<script>
  import { gallery } from './config.js'
  import { KAWUNG_CSS } from './ornaments.js'

  let dlg = $state()
  let idx = $state(0)
  let startX = 0

  const show = (i) => {
    idx = i
    dlg.showModal()
  }
  const step = (d) => (idx = (idx + d + gallery.length) % gallery.length)
  const onkey = (e) => {
    if (e.key === 'ArrowRight') step(1)
    else if (e.key === 'ArrowLeft') step(-1)
  }
  const onup = (e) => {
    const dx = e.clientX - startX
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1)
  }
</script>

<section id="galeri" class="sec gallery" style:background-image={KAWUNG_CSS}>
  <h2 class="display">Our Gallery</h2>

  <ul class="grid">
    {#each gallery as g, i}
      <li
        class:wide={g.wide}
        class:tall={g.tall}
        class:short={g.short}
        style:--c={g.c}
        style:--r={g.r}
      >
        <button type="button" onclick={() => show(i)} aria-label={`Perbesar foto ${i + 1} dari ${gallery.length}`}>
          <img src={g.src} alt={g.alt} style:object-position={g.pos} loading="lazy" />
        </button>
      </li>
    {/each}
  </ul>
</section>

<dialog
  bind:this={dlg}
  class="lb"
  aria-label="Foto galeri"
  onkeydown={onkey}
  onclick={(e) => e.target === dlg && dlg.close()}
>
  <div class="frame" role="presentation" onpointerdown={(e) => (startX = e.clientX)} onpointerup={onup}>
    <img src={gallery[idx].src} alt={gallery[idx].alt} />
  </div>
  <div class="bar">
    <button class="btn ghost" type="button" onclick={() => step(-1)} aria-label="Foto sebelumnya">Sebelumnya</button>
    <span aria-live="polite">{idx + 1} / {gallery.length}</span>
    <button class="btn ghost" type="button" onclick={() => step(1)} aria-label="Foto berikutnya">Berikutnya</button>
    <button class="btn" type="button" onclick={() => dlg.close()}>Tutup</button>
  </div>
</dialog>

<style>
  h2 {
    font-size: clamp(2.9rem, 11vw, 6.4rem);
    margin-bottom: clamp(2rem, 6vw, 4rem);
    text-align: right;
  }

  .grid {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    grid-auto-rows: 7.2rem;
    grid-auto-flow: dense;
    gap: 0.5rem;
  }
  li {
    grid-column: span 1;
    grid-row: span 3;
    min-width: 0;
  }
  li.wide {
    grid-column: span 2;
    grid-row: span var(--r);
  }
  li.tall {
    grid-row: span 3;
  }
  li.short {
    grid-row: span 1;
  }

  li button {
    display: block;
    width: 100%;
    height: 100%;
    padding: 0;
    border: 0;
    background: var(--ink);
    cursor: zoom-in;
    overflow: hidden;
  }
  li img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: scale 0.5s;
  }
  li button:hover img {
    scale: 1.05;
  }

  @media (min-width: 820px) {
    .grid {
      grid-template-columns: repeat(6, 1fr);
      grid-auto-rows: clamp(5rem, 11vw, 9.5rem);
      gap: 0.6rem;
    }
    li,
    li.wide,
    li.tall,
    li.short {
      grid-column: span var(--c);
      grid-row: span var(--r);
    }
  }

  .lb {
    width: min(100vw, 70rem);
    max-width: 100vw;
    max-height: 100dvh;
    height: 100dvh;
    margin: auto;
    padding: 1rem;
    border: 0;
    background: color-mix(in srgb, var(--ink) 96%, transparent);
    color: var(--ivory);
  }
  .lb[open] {
    display: grid;
    grid-template-rows: 1fr auto;
    gap: 1rem;
  }
  .lb::backdrop {
    background: rgb(20 10 8 / 0.9);
  }
  .frame {
    min-height: 0;
    display: grid;
    place-items: center;
    touch-action: pan-y;
  }
  .frame img {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
  }
  .bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
  }
</style>
