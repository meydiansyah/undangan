<script>
  import { verse } from './config.js'
  import { PARANG_CSS } from './ornaments.js'
</script>

<section class="sec ink verse" style:--parang={PARANG_CSS} aria-label="Ayat">
  <blockquote>
    <p class="arab" lang="ar" dir="rtl">{verse.arab}</p>
    <p class="id">{verse.id}</p>
    <footer class="display">{verse.source}</footer>
  </blockquote>
</section>

<style>
  .verse {
    background-image: var(--parang);
    padding-block: clamp(7rem, 22vw, 12rem);
  }
  blockquote {
    display: grid;
    gap: clamp(2rem, 5vw, 3.5rem);
    justify-items: center;
    text-align: center;
  }
  .arab {
    font-family: var(--arab);
    font-size: clamp(1.35rem, 5.2vw, 2.2rem);
    line-height: 2;
    max-width: 46rem;
  }
  .id {
    max-width: 32rem;
    font-size: 0.97rem;
    text-align: justify;
    text-align-last: center;
    hyphens: manual;
    opacity: 0.92;
  }
  footer {
    font-family: var(--display);
    font-weight: 500;
    font-style: italic;
    color: var(--gold);
    font-size: 1.4rem;
  }
</style>
