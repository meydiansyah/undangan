<script>
  import { gift } from './config.js'
  import { KAWUNG_BRASS_CSS } from './ornaments.js'

  let status = $state('')
  let copiedIdx = $state(-1)

  async function copy(acc, i) {
    try {
      try {
        await navigator.clipboard.writeText(acc.number)
      } catch {
        // Cadangan untuk peramban yang menolak Clipboard API.
        const t = document.createElement('textarea')
        t.value = acc.number
        t.style.position = 'fixed'
        t.style.opacity = '0'
        document.body.append(t)
        t.select()
        const ok = document.execCommand('copy')
        t.remove()
        if (!ok) throw new Error('copy failed')
      }
      copiedIdx = i
      status = `Nomor rekening ${acc.bank} tersalin.`
      setTimeout(() => copiedIdx === i && ((copiedIdx = -1), (status = '')), 2500)
    } catch {
      status = `Salin manual: ${acc.number}`
    }
  }
</script>

<section id="hadiah" class="sec ivory on-ivory" style:background-image={KAWUNG_BRASS_CSS}>
  <div class="text">
    <h2 class="display">Amplop Digital</h2>
    {#each gift.intro as p}
      <p>{p}</p>
    {/each}
  </div>

  <ul class="accounts">
    {#each gift.accounts as a, i}
      <li>
        <div>
          <p class="bank display">{a.bank}</p>
          <p class="num">{a.number}</p>
          <p class="holder">a.n. {a.holder}</p>
        </div>
        <button class="btn" type="button" onclick={() => copy(a, i)}>
          {copiedIdx === i ? 'Tersalin' : 'Salin Nomor'}
        </button>
      </li>
    {/each}
  </ul>

  <p class="status" role="status">{status}</p>
</section>

<style>
  .sec {
    display: grid;
    gap: clamp(2.5rem, 6vw, 4rem);
  }
  .text {
    display: grid;
    gap: 1.2rem;
    max-width: 36rem;
  }
  h2 {
    font-size: clamp(2.9rem, 11vw, 6rem);
    margin-bottom: 1rem;
  }
  .text p {
    text-wrap: pretty;
  }

  .accounts {
    list-style: none;
    margin: 0;
    padding: 0;
    max-width: 40rem;
  }
  li {
    display: grid;
    gap: 1.2rem;
    padding-block: 1.6rem;
    border-top: 1px solid color-mix(in srgb, var(--maroon) 35%, transparent);
  }
  li:last-child {
    border-bottom: 1px solid color-mix(in srgb, var(--maroon) 35%, transparent);
  }
  .bank {
    font-size: 1.7rem;
    font-weight: 600;
    font-style: italic;
    color: var(--brass);
  }
  .num {
    font-family: var(--display);
    font-size: clamp(1.9rem, 8vw, 2.6rem);
    font-weight: 600;
    font-variant-numeric: lining-nums tabular-nums;
    letter-spacing: 0.02em;
    overflow-wrap: anywhere;
  }
  .holder {
    opacity: 0.85;
  }
  .status {
    min-height: 1.5em;
    font-weight: 600;
  }

  @media (min-width: 640px) {
    li {
      grid-template-columns: 1fr auto;
      align-items: center;
    }
  }
  @media (min-width: 900px) {
    .sec {
      grid-template-columns: 1fr 1fr;
      align-items: start;
    }
    .status {
      grid-column: 2;
      margin-top: -2rem;
    }
  }
</style>
