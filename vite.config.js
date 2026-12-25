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

// Dunia 3D diunduh bersama halamannya, tidak menunggu naskah utama selesai dibaca.
const duniaLebihAwal = {
  name: 'dunia-lebih-awal',
  transformIndexHtml: {
    order: 'post',
    handler(html, { path, bundle }) {
      const dunia = path.includes('/game/') && Object.values(bundle ?? {}).find((f) => f.name === 'world')
      return dunia ? [{ tag: 'link', attrs: { rel: 'modulepreload', crossorigin: true, href: `/${dunia.fileName}` }, injectTo: 'head' }] : []
    },
  },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [svelte(), duniaLebihAwal, { name: 'ucapan', configureServer: ucapan, configurePreviewServer: ucapan }],
  // Chunk scene (three.js, ~650 kB) dimuat lazy setelah halaman tampil; tidak bisa dikecilkan lagi.
  build: {
    chunkSizeWarningLimit: 750,
    // Dua halaman: undangan biasa (/) dan versi permainan 3D (/game/).
    rollupOptions: { input: ['index.html', 'game/index.html'] },
  },
})
