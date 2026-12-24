import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [svelte()],
  // Chunk scene (three.js, ~650 kB) dimuat lazy setelah halaman tampil; tidak bisa dikecilkan lagi.
  build: {
    chunkSizeWarningLimit: 750,
    // Dua halaman: undangan biasa (/) dan versi permainan 3D (/game/).
    rollupOptions: { input: ['index.html', 'game/index.html'] },
  },
})
