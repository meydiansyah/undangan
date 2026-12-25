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

// Langkah pemain. Benda kecil yang tepat di depan disisihi dari sisi yang lebih cepat bebas; di depan benda lebar ia berhenti.
export function langkah(pos, dx, dz, colliders) {
  const len = Math.hypot(dx, dz)
  const maju = (p, m) => {
    const to = step(p, (dx / len) * m, (dz / len) * m, colliders)
    return Math.hypot(to.x - p.x, to.z - p.z) > m * 0.4 ? to : null
  }
  const serong = (p, m, sisi) => step(p, ((dx * 0.3 - dz * sisi) / len) * m, ((dz * 0.3 + dx * sisi) / len) * m, colliders)
  if (!len) return pos
  const lancar = maju(pos, len)
  if (lancar) return lancar
  const lama = (sisi) => {
    let p = pos
    for (let n = 1; n <= 12; n++) {
      p = maju(p, 0.25) ?? serong(p, 0.25, sisi)
      if (((p.x - pos.x) * dx + (p.z - pos.z) * dz) / len > 1) return n
    }
    return Infinity
  }
  const [kanan, kiri] = [lama(1), lama(-1)]
  return Math.min(kanan, kiri) < Infinity ? serong(pos, len, kanan <= kiri ? 1 : -1) : step(pos, dx, dz, colliders)
}

// Sejauh mana kamera bisa mundur dari p ke arah (sx, sz) sebelum menabrak salah satu benda.
export function mundur(p, sx, sz, jauh, colliders) {
  for (const c of colliders) {
    const r = c.r + 0.3
    const maju = (c.x - p.x) * sx + (c.z - p.z) * sz
    const samping = (c.x - p.x) * sz - (c.z - p.z) * sx
    if (maju > 0 && Math.abs(samping) < r) jauh = Math.min(jauh, maju - Math.sqrt(r * r - samping * samping))
  }
  return Math.max(1, jauh)
}

// Titik di luar pelataran ditarik ke tepinya.
function dalam({ x, z }) {
  const k = Math.min(1, (LIMIT - 0.05) / Math.hypot(x, z))
  return { x: x * k, z: z * k }
}

const lowong = ({ x, z }, colliders) => Math.hypot(x, z) <= LIMIT && colliders.every((c) => (x - c.x) ** 2 + (z - c.z) ** 2 > (c.r + R) ** 2)
// Garis lurus a ke b tidak menabrak apa pun. Benda yang sedang disentuh di titik awal tidak dihitung menghalangi.
const lurus = (a, b, colliders) => {
  const dx = b.x - a.x
  const dz = b.z - a.z
  const n = dx * dx + dz * dz || 1
  return colliders.every((c) => {
    const k = Math.max(0, Math.min(1, ((c.x - a.x) * dx + (c.z - a.z) * dz) / n))
    const d = (a.x + dx * k - c.x) ** 2 + (a.z + dz * k - c.z) ** 2
    return d >= (c.r + R - 0.03) ** 2 || Math.sqrt(d) >= Math.hypot(a.x - c.x, a.z - c.z) - 0.01
  })
}

// Titik-titik yang dilalui dari a ke b, memutari benda. Tujuan yang tertutup benda diganti titik terdekat yang bisa didatangi.
const SEL = 0.5
const N = (LIMIT / SEL) * 2 + 1
export function rute(a, b, colliders) {
  b = dalam(b)
  const bisa = lowong(b, colliders)
  if (bisa && lurus(a, b, colliders)) return [b]
  const titik = (i) => ({ x: (i % N) * SEL - LIMIT, z: Math.floor(i / N) * SEL - LIMIT })
  const kolom = (v) => Math.max(0, Math.min(N - 1, Math.round((v + LIMIT) / SEL)))
  const awal = kolom(a.z) * N + kolom(a.x)
  const dari = new Int32Array(N * N).fill(-1)
  dari[awal] = awal
  const antrean = [awal]
  let dekat = awal
  let jarak = Infinity
  for (let n = 0; n < antrean.length; n++) {
    const i = antrean[n]
    const p = titik(i)
    const d = Math.hypot(p.x - b.x, p.z - b.z)
    if (d < jarak) [dekat, jarak] = [i, d]
    if (bisa && d < SEL) break
    for (const [sx, sz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const x = (i % N) + sx
      const z = Math.floor(i / N) + sz
      const j = z * N + x
      if (x < 0 || z < 0 || x >= N || z >= N || dari[j] >= 0) continue
      dari[j] = lowong(titik(j), colliders) ? i : awal
      if (dari[j] === i) antrean.push(j)
    }
  }
  const jejak = bisa && jarak < SEL ? [b] : []
  for (let i = dekat; i !== awal; i = dari[i]) jejak.unshift(titik(i))
  // Tikungan yang tidak perlu dibuang.
  const jalur = []
  for (let kini = a, i = 0; i < jejak.length; i++) {
    let j = jejak.length - 1
    while (j > i && !lurus(kini, jejak[j], colliders)) j--
    jalur.push((kini = jejak[(i = j)]))
  }
  return jalur
}

// Tuas: getaran jempol di tengah diabaikan, laju penuh sudah tercapai di 60% jari-jari.
export function dorong(dx, dy, jari) {
  const len = Math.hypot(dx, dy)
  const k = len && Math.max(0, Math.min(1, (len / jari - 0.12) / 0.48)) / len
  return { x: dx * k, y: dy * k }
}
