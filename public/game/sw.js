// Hanya untuk /game/. Berkas yang pernah terunduh diambil dari simpanan; halamannya sendiri selalu dicoba dari jaringan dulu.
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))

async function page(request) {
  const cache = await caches.open('game')
  const fresh = fetch(request).then((r) => {
    if (r.ok) cache.put('/game/', r.clone())
    return r
  })
  const slow = new Promise((done) => setTimeout(done, 3000))
  const answer = await Promise.race([fresh.catch(() => null), slow])
  return answer ?? (await cache.match('/game/')) ?? fresh
}

async function file(request) {
  const cache = await caches.open('game')
  const saved = await cache.match(request)
  if (saved) return saved
  const r = await fetch(request)
  if (r.ok && r.status === 200) cache.put(request, r.clone())
  return r
}

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET' || url.origin !== location.origin) return
  if (e.request.mode === 'navigate') e.respondWith(page(e.request))
  else if (/^\/(assets|img)\//.test(url.pathname)) e.respondWith(file(e.request))
})
