<script>
  import { LAJUR_CSS, PUCUK_REBUNG_CSS } from './ornaments.js'

  let { opened, reduced } = $props()
</script>

<!-- Latar kain songket di belakang seluruh halaman. Terlihat di sampul, galeri, dan acara. -->
<div
  class="stage"
  class:opened={opened || reduced}
  class:still={reduced}
  aria-hidden="true"
  style:--lajur={LAJUR_CSS}
  style:--pucuk={PUCUK_REBUNG_CSS}
>
  <i class="pucuk"></i>
  <i class="lajur l"></i>
  <i class="lajur r"></i>
</div>

<style>
  /* Kain tenun: benang lungsin dan pakan sangat tipis di atas marun, tepi digelapkan. */
  .stage {
    position: fixed;
    inset: 0;
    z-index: 0;
    pointer-events: none;
    background:
      radial-gradient(ellipse at 50% 35%, transparent 45%, rgb(0 0 0 / 0.4) 100%),
      repeating-linear-gradient(0deg, rgb(227 176 76 / 0.04) 0 1px, transparent 1px 4px),
      repeating-linear-gradient(90deg, rgb(227 176 76 / 0.03) 0 1px, transparent 1px 4px),
      var(--maroon);
  }

  .stage i {
    position: absolute;
    display: block;
  }

  .pucuk {
    inset: 0 0 auto 0;
    height: 24px;
    background: var(--pucuk) repeat-x;
    background-size: 28px 24px;
    opacity: 0.55;
    scale: 1 -1;
  }

  /* Lebar mengikuti gutter halaman, jadi rantai berlian selalu muat utuh di tepi layar. */
  .lajur {
    top: 0;
    bottom: 0;
    width: min(var(--pad), 40px);
    background: var(--lajur) repeat-y;
    background-size: 100% auto;
    clip-path: inset(0 0 100% 0);
  }
  /* Di HP tepi layar terlalu sempit; lajur membuat tampilan penuh. Bingkai panel sudah cukup. */
  @media (max-width: 640px) {
    .stage .lajur {
      display: none;
    }
  }
  .lajur.l {
    left: 0;
  }
  .lajur.r {
    right: 0;
  }

  /* Satu momen: lajur ditenun turun, selaras dengan tirai yang terbelah. */
  .opened .lajur {
    clip-path: inset(0);
    transition: clip-path 2.6s cubic-bezier(0.65, 0, 0.35, 1) 0.2s;
  }
  .still .lajur {
    transition: none;
  }
</style>
