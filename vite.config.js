import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vite'

// Di Vercel, api/ucapan.js berjalan sendiri. Di komputer sendiri, Vite yang meneruskannya.
const ucapan = (server) => {
  server.middlewares.use('/api/ucapan', async (req, res) => {
    const { [req.method]: jalan } = await import('./api/ucapan.js')
    if (!jalan) return res.writeHead(405).end()
    const body = req.method === 'POST' ? Buffer.concat(await req.toArray()) : undefined
    const r = await jalan(new Request('http://localhost/api/ucapan', { method: req.method, body }))
    res.writeHead(r.status, Object.fromEntries(r.headers)).end(await r.text())
  })
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [svelte(), { name: 'ucapan', configureServer: ucapan, configurePreviewServer: ucapan }],
  // Chunk scene (three.js, ~650 kB) dimuat lazy setelah halaman tampil; tidak bisa dikecilkan lagi.
  build: {
    chunkSizeWarningLimit: 750,
    // Dua halaman: undangan biasa (/) dan versi permainan 3D (/game/).
    rollupOptions: { input: ['index.html', 'game/index.html'] },
  },
})
