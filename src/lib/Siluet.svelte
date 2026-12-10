<script>
  import { SILUET } from './ornaments.js'

  // Warna isi diatur pemanggil lewat --tone. Tepi dan detail digambar dengan garis emas tipis, seperti ukiran.
  let { kind } = $props()
  const s = SILUET[kind]
</script>

<svg viewBox={s.vb} aria-hidden="true" focusable="false">
  <path class="body" d={s.fill} fill-rule="evenodd" />
  <path class="cut" d={s.cut} />
</svg>

<style>
  svg {
    display: block;
    width: 100%;
    height: auto;
    fill: var(--tone);
  }
  .body,
  .cut {
    stroke: var(--gold);
    stroke-width: 1;
    stroke-linecap: round;
    stroke-linejoin: round;
    vector-effect: non-scaling-stroke;
  }
  .body {
    stroke-opacity: 0.6;
  }
  .cut {
    fill: none;
    stroke-opacity: 0.45;
  }
</style>
