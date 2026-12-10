<script>
  import { couple } from './config.js'
  import { KAWUNG_BRASS_CSS } from './ornaments.js'
  const people = [
    { ...couple.bridePerson, cls: 'bride' },
    { ...couple.groomPerson, cls: 'groom' },
  ]
</script>

<section id="mempelai" class="sec ivory on-ivory" style:background-image={KAWUNG_BRASS_CSS}>
  <div class="head">
    <p class="arab" lang="ar" dir="rtl">{couple.salamArab}</p>
    <p class="lede">{couple.opening}</p>
  </div>

  <div class="pair">
    {#each people as p, i}
      <figure class="person {p.cls}">
        <div class="arch">
          <img src={p.photo} alt={`Foto ${p.name}`} style:object-position={p.pos} loading="lazy" />
        </div>
        <figcaption>
          <h2 class="display">{p.name}</h2>
          <p>{p.parents}</p>
        </figcaption>
      </figure>
      {#if i === 0}<span class="amp display" aria-hidden="true">&amp;</span>{/if}
    {/each}
  </div>
</section>

<style>
  .head {
    display: grid;
    gap: 1.5rem;
    max-width: 38rem;
    margin-bottom: clamp(3rem, 8vw, 6rem);
  }
  .arab {
    font-family: var(--arab);
    font-size: clamp(1.6rem, 5vw, 2.2rem);
    line-height: 2;
    color: var(--brass);
  }

  .pair {
    position: relative;
    display: grid;
    gap: 3rem;
  }

  .person {
    display: grid;
    gap: 1.25rem;
    width: min(100%, 22rem);
  }
  .groom {
    justify-self: end;
  }

  .arch {
    aspect-ratio: 4 / 5;
    overflow: hidden;
    border-radius: 999px 999px 0 0;
    background: color-mix(in srgb, var(--maroon) 12%, var(--ivory));
    /* Bingkai jendela rumah gadang: lengkung ganda mengikuti bentuk foto. */
    margin: 12px;
    box-shadow:
      0 0 0 5px var(--ivory),
      0 0 0 6px var(--brass),
      0 0 0 11px var(--ivory),
      0 0 0 12px color-mix(in srgb, var(--brass) 50%, transparent);
  }
  .arch img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  h2 {
    font-size: clamp(1.9rem, 6vw, 2.6rem);
    font-weight: 600;
    line-height: 1.1;
    margin-bottom: 0.5rem;
  }

  .amp {
    display: none;
  }

  @media (min-width: 820px) {
    .pair {
      grid-template-columns: 1fr 1fr;
      gap: 12vw;
      align-items: start;
      max-width: 64rem;
      margin-inline: auto;
    }
    .person {
      width: min(100%, 26rem);
    }
    .groom {
      margin-top: 7rem;
      justify-self: start;
    }
    .amp {
      display: block;
      position: absolute;
      left: 50%;
      top: 38%;
      translate: -50% -50%;
      font-style: italic;
      font-size: clamp(4rem, 7vw, 6.5rem);
      color: var(--brass);
      pointer-events: none;
    }
  }
</style>
