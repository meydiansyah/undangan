<script>
  import { gsap } from 'gsap'
  import { ScrollTrigger } from 'gsap/ScrollTrigger'
  import { story } from './config.js'
  import { PARANG_BRASS_CSS } from './ornaments.js'

  let { reduced } = $props()
  let list = $state()
  let thread = $state()

  $effect(() => {
    if (reduced || !list || !thread) return
    gsap.registerPlugin(ScrollTrigger)
    const ctx = gsap.context(() => {
      gsap.fromTo(
        thread,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: { trigger: list, start: 'top 70%', end: 'bottom 70%', scrub: 0.6 },
        },
      )
    })
    return () => ctx.revert()
  })
</script>

<section id="kisah" class="sec ivory on-ivory" style:background-image={PARANG_BRASS_CSS}>
  <h2 class="display">Our Story</h2>
  <h3 class="display">{story.title}</h3>

  <div class="list" bind:this={list}>
    <span class="rail" aria-hidden="true"></span>
    <span class="thread" aria-hidden="true" bind:this={thread}></span>
    {#each story.paragraphs as p}
      <p><i aria-hidden="true"></i>{p}</p>
    {/each}
  </div>
</section>

<style>
  h2 {
    font-size: clamp(2.5rem, 9.5vw, 5rem);
    margin-bottom: 0.75rem;
  }
  h3 {
    font-size: clamp(1.5rem, 5.5vw, 2.4rem);
    font-style: italic;
    font-weight: 500;
    color: var(--brass);
    margin-bottom: clamp(3rem, 8vw, 5rem);
  }

  .list {
    position: relative;
    display: grid;
    gap: clamp(2.5rem, 6vw, 4rem);
    padding-left: 2.4rem;
    max-width: 38rem;
  }

  .rail,
  .thread {
    position: absolute;
    left: 0.45rem;
    top: 0.6rem;
    bottom: 0.6rem;
    width: 1px;
    background: color-mix(in srgb, var(--maroon) 25%, transparent);
  }
  .thread {
    background: var(--brass);
    width: 2px;
    left: calc(0.45rem - 0.5px);
    transform-origin: top;
  }

  p {
    position: relative;
    font-size: 1.08rem;
    line-height: 1.8;
    text-wrap: pretty;
  }
  p i {
    position: absolute;
    left: -2.4rem;
    top: 0.62em;
    width: 0.9rem;
    height: 0.9rem;
    rotate: 45deg;
    background: var(--ivory);
    border: 2px solid var(--brass);
  }

  @media (min-width: 900px) {
    .list {
      margin-left: 22vw;
    }
  }
</style>
