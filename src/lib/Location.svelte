<script>
  import { events } from './config.js'
  import { KAWUNG_CSS } from './ornaments.js'

  const [lat, lng] = events.coords
  // Embed tanpa API key. Pin di titik rumah mempelai wanita.
  const embed = `https://maps.google.com/maps?q=${lat},${lng}&z=17&hl=id&output=embed`
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`
</script>

<section id="lokasi" class="sec ink location" style:background-image={KAWUNG_CSS}>
  <h2 class="display">Lokasi Acara</h2>
  <p class="place">{events.place}</p>

  <div class="frame">
    <iframe
      src={embed}
      title="Peta lokasi acara: {events.place}"
      loading="lazy"
      referrerpolicy="no-referrer-when-downgrade"
    ></iframe>
  </div>

  <a class="btn" href={directions} target="_blank" rel="noopener noreferrer">Petunjuk Arah</a>
</section>

<style>
  .location {
    display: grid;
    justify-items: center;
    gap: 1.5rem;
    text-align: center;
  }
  h2 {
    font-size: clamp(2.9rem, 11vw, 6rem);
  }
  .place {
    max-width: 26rem;
    text-wrap: balance;
  }
  /* Bingkai emas ganda, senada dengan panel sampul. */
  .frame {
    width: min(100%, 46rem);
    margin-top: 0.5rem;
    padding: 6px;
    border: 1px solid color-mix(in srgb, var(--gold) 70%, transparent);
    outline: 1px solid color-mix(in srgb, var(--gold) 35%, transparent);
    outline-offset: 5px;
    background: var(--ink);
  }
  iframe {
    display: block;
    width: 100%;
    aspect-ratio: 4 / 3;
    border: 0;
    filter: sepia(0.25) saturate(0.9);
  }
  .btn {
    margin-top: 1rem;
  }
</style>
