<script>
  let { state, ontoggle } = $props()
  const on = $derived(state === 'playing')
</script>

<button
  class="music"
  type="button"
  aria-pressed={on}
  aria-label={on ? 'Jeda musik' : 'Putar musik'}
  onclick={ontoggle}
>
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
    <path d="M9 18V6l10-2v12" />
    <ellipse cx="6.5" cy="18" rx="2.5" ry="2" fill="currentColor" />
    <ellipse cx="16.5" cy="16" rx="2.5" ry="2" fill="currentColor" />
    {#if !on}<path d="M3 3l18 18" />{/if}
  </svg>
</button>

<style>
  .music {
    position: fixed;
    z-index: 10;
    top: max(0.9rem, env(safe-area-inset-top));
    right: max(0.9rem, env(safe-area-inset-right));
    width: 48px;
    height: 48px;
    display: grid;
    place-items: center;
    padding: 0;
    border: 1px solid var(--gold);
    border-radius: 50%;
    background: var(--ink);
    color: var(--gold);
    cursor: pointer;
  }
  .music:hover {
    background: var(--gold);
    color: var(--ink);
  }
</style>
