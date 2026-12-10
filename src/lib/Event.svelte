<script>
  import { events } from './config.js'
  import { PUCUK_REBUNG_CSS, PARANG_CSS } from './ornaments.js'
  import Siluet from './Siluet.svelte'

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
        {#if i === 1}
          <div class="gunungan" aria-hidden="true"><Siluet kind="gunungan" /></div>
        {/if}
        <p class="num display" aria-hidden="true">{e.date}</p>
        <div class="info">
          <h3 class="display">{e.name}</h3>
          <p>{e.day}, {e.date} {e.month}</p>
          <p>{e.time}</p>
          <a class="btn ghost" href={e.maps} target="_blank" rel="noopener noreferrer">
            Buka Lokasi di Google Maps
          </a>
        </div>
      </article>
    {/each}
  </div>

</section>

<style>
  /* Gunungan Jawa mengisi ruang kosong di sisi kiri hari kedua (kontennya rata kanan). */
  .gunungan {
    position: absolute;
    top: 0;
    left: 0;
    width: clamp(92px, 15vw, 170px);
    --tone: #2e0909;
  }
  .rebung {
    position: absolute;
    inset: 0 0 auto 0;
    opacity: 0.8;
  }

  h2 {
    font-size: clamp(2.9rem, 11vw, 6.4rem);
    margin-bottom: clamp(2rem, 5vw, 3rem);
  }

  .count {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 0.5rem;
    max-width: 30rem;
    margin-bottom: clamp(4rem, 10vw, 7rem);
    border-block: 1px solid color-mix(in srgb, var(--gold) 55%, transparent);
    padding-block: 1rem;
  }
  .count div {
    display: grid;
    justify-items: start;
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
    margin-bottom: clamp(4rem, 10vw, 7rem);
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
  .info .btn {
    margin-top: 1rem;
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
