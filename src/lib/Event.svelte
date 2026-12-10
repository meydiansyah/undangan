<script>
  import { events } from './config.js'
  import { PUCUK_REBUNG_CSS, PARANG_CSS } from './ornaments.js'

  const target = new Date(events.countdownTo).getTime()
  const end = new Date(events.endsAt).getTime()

  let now = $state(Date.now())
  $effect(() => {
    const t = setInterval(() => (now = Date.now()), 1000)
    return () => clearInterval(t)
  })

  const phase = $derived(target - now > 0 ? 'before' : now <= end ? 'during' : 'after')
  const left = $derived.by(() => {
    const s = Math.max(0, Math.floor((target - now) / 1000))
    return [
      ['Hari', Math.floor(s / 86400)],
      ['Jam', Math.floor((s % 86400) / 3600)],
      ['Menit', Math.floor((s % 3600) / 60)],
      ['Detik', s % 60],
    ]
  })

  const list = [events.akad, events.resepsi]
</script>

<section id="acara" class="sec event" style:background-image={PARANG_CSS}>
  <div class="rebung" style:background-image={PUCUK_REBUNG_CSS} aria-hidden="true"></div>

  <h2 class="display">Save The Date</h2>

  {#if phase === 'before'}
    <div class="count" role="timer" aria-label="Hitung mundur menuju akad nikah">
      {#each left as [label, value]}
        <div>
          <b class="display">{String(value).padStart(2, '0')}</b>
          <span>{label}</span>
        </div>
      {/each}
    </div>
  {:else if phase === 'during'}
    <p class="state">Rangkaian acara sedang berlangsung.</p>
  {:else}
    <p class="state">Acara telah berlangsung. Terima kasih atas doa dan kehadiran Anda.</p>
  {/if}

  <div class="days">
    {#each list as e, i}
      <article class="day" class:second={i === 1}>
        <p class="num display" aria-hidden="true">{e.date}</p>
        <div class="info">
          <h3 class="display">{e.name}</h3>
          <p>{e.day}, {e.date} {e.month}</p>
          <p>{e.time}</p>
        </div>
      </article>
    {/each}
  </div>

  <img
    class="adegan"
    src="/img/aksen/aksen-belakang.webp"
    alt="Gunungan Jawa berisi rumah gadang Minangkabau, didampingi wayang"
    width="1290"
    height="1150"
    loading="lazy"
  />
  <img class="adegan depan" src="/img/aksen/aksen-depan.webp" alt="" width="1290" height="1150" />
</section>

<style>
  .event {
    padding-bottom: 0;
  }
  /* Ilustrasi Jawa-Minang menutup section, melebar sampai tepi layar. */
  .adegan {
    --lebar: min(40rem, 100% + 2 * var(--pad));
    width: var(--lebar);
    max-width: none;
    height: auto;
    margin: clamp(2.5rem, 8vw, 4rem) 0 0 calc(50% - var(--lebar) / 2);
  }
  /* Lapisan depan (wayang, daun, gandum) menempel di bawah layar selama section ini,
     lalu berlabuh tepat di atas lapisan belakang di ujung section. */
  .depan {
    position: sticky;
    bottom: 0;
    margin-top: calc(var(--lebar) * -1150 / 1290);
    pointer-events: none;
  }
  .rebung {
    position: absolute;
    inset: 0 0 auto 0;
    opacity: 0.8;
  }

  h2 {
    font-size: clamp(2.9rem, 11vw, 6.4rem);
    margin-bottom: clamp(2rem, 5vw, 3rem);
    text-align: center;
  }

  .count {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 0.5rem;
    max-width: 30rem;
    margin: 0 auto clamp(3.5rem, 9vw, 6rem);
    border-block: 1px solid color-mix(in srgb, var(--gold) 55%, transparent);
    padding-block: 1rem;
  }
  .count div {
    display: grid;
    justify-items: center;
  }
  .count b {
    font-size: clamp(2.5rem, 10vw, 3.8rem);
    font-weight: 500;
    font-variant-numeric: lining-nums tabular-nums;
    line-height: 1;
  }
  .count span {
    font-size: 0.9rem;
  }
  .state {
    font-family: var(--display);
    font-size: 1.6rem;
    max-width: 24rem;
    margin: 0 auto clamp(3.5rem, 9vw, 6rem);
    text-align: center;
  }

  .days {
    display: grid;
    gap: clamp(3rem, 8vw, 5rem);
  }
  .day {
    position: relative;
    display: flex;
    align-items: flex-end;
    gap: clamp(1rem, 4vw, 2.5rem);
  }
  .day.second {
    flex-direction: row-reverse;
    justify-content: flex-start;
    text-align: right;
  }
  .day.second .info {
    justify-items: end;
  }

  .num {
    font-size: clamp(7.5rem, 32vw, 15rem);
    line-height: 0.8;
    font-weight: 300;
    color: var(--gold);
  }
  .info {
    display: grid;
    gap: 0.35rem;
    justify-items: start;
    padding-bottom: 0.4rem;
  }
  .info h3 {
    font-size: clamp(1.9rem, 6vw, 2.5rem);
    font-weight: 600;
    font-style: italic;
    margin-bottom: 0.3rem;
  }

  @media (max-width: 520px) {
    .day,
    .day.second {
      flex-direction: column;
      align-items: flex-start;
      text-align: left;
      gap: 1rem;
    }
    .day.second {
      align-items: flex-end;
      text-align: right;
    }
  }
</style>
