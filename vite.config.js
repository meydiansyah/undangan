import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [svelte()],
  // Chunk scene (three.js, ~590 kB) dimuat lazy setelah halaman tampil; tidak bisa dikecilkan lagi.
  build: { chunkSizeWarningLimit: 650 },
})
