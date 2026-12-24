// Gerak karakter di tanah (x, z): pelataran bundar dan benda bulat yang tidak bisa ditembus.
export const LIMIT = 24
const R = 0.6 // jari-jari badan karakter

export function step(pos, dx, dz, colliders) {
  let x = pos.x + dx
  let z = pos.z + dz
  // Didorong keluar sepanjang garis pusat, jadi karakter meluncur mengitari benda.
  for (const c of colliders) {
    const ox = x - c.x
    const oz = z - c.z
    const d = Math.hypot(ox, oz)
    const min = c.r + R
    if (d < min) {
      const k = d ? min / d : 0
      x = d ? c.x + ox * k : c.x + min
      z = c.z + oz * k
    }
  }
  const far = Math.hypot(x, z)
  if (far > LIMIT) {
    x *= LIMIT / far
    z *= LIMIT / far
  }
  return { x, z }
}
