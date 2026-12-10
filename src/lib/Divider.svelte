<script>
  import { SONGKET_CSS } from './ornaments.js'
  // tone: 'ink' untuk pita di atas section gelap, 'maroon' bila di atas kelir 3D (transparan).
  let { tone = 'ink' } = $props()
</script>

<div class="divider {tone}" style:background-image={SONGKET_CSS} aria-hidden="true"></div>

<style>
  .divider {
    position: relative;
    z-index: 1;
    height: 32px;
    background-repeat: repeat-x;
    background-position: center;
  }
  .ink {
    background-color: var(--ink);
  }
</style>
