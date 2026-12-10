// Nama tamu dari ?kpd=Bapak+Budi. Dipakai sebagai teks biasa, tidak pernah sebagai HTML.
export function guestName() {
  const raw = new URLSearchParams(location.search).get('kpd') ?? ''
  const name = raw.replace(/\s+/g, ' ').trim().slice(0, 60)
  return name || 'Tamu Undangan'
}
