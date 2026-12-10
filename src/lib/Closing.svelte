<script>
  import { couple, closing } from './config.js'
  import { PUCUK_REBUNG_CSS, KAWUNG_CSS } from './ornaments.js'
</script>

<footer id="penutup" class="sec ink closing" style:background-image={KAWUNG_CSS}>
  <div class="rebung" style:background-image={PUCUK_REBUNG_CSS} aria-hidden="true"></div>
  <p class="text">{closing.text}</p>
  <p class="names script">{couple.bride} <i>&amp;</i> {couple.groom}</p>
</footer>

<style>
  .closing {
    display: grid;
    gap: 2.5rem;
    justify-items: center;
    text-align: center;
    padding-block: clamp(8rem, 24vw, 13rem);
  }
  .rebung {
    position: absolute;
    inset: 0 0 auto 0;
    opacity: 0.8;
  }
  .text {
    max-width: 26rem;
    text-wrap: balance;
  }
  .names {
    font-size: clamp(3.6rem, 15vw, 8rem);
  }
  .names i {
    font-family: var(--display);
    font-size: 0.6em;
    color: var(--gold);
    font-weight: 400;
  }
</style>
