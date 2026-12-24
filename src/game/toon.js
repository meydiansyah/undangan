// Bahan dan bentuk dasar bergaya mainan: bayangan lembut, sudut membulat, garis tepi tipis.
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

// Tangga terang-gelap yang halus: tetap terasa kartun tanpa pita warna yang keras.
const ramp = new Uint8Array(32).map((_, i) => {
  const t = Math.min(1, Math.max(0, (i / 31 - 0.3) / 0.45))
  return 165 + 90 * t * t * (3 - 2 * t)
})
export const steps = new THREE.DataTexture(ramp, ramp.length, 1, THREE.RedFormat)
steps.magFilter = steps.minFilter = THREE.LinearFilter
steps.needsUpdate = true

const mats = new Map()
export function mat(color) {
  if (!mats.has(color)) mats.set(color, new THREE.MeshToonMaterial({ color, gradientMap: steps }))
  return mats.get(color)
}
const ink = new THREE.MeshBasicMaterial({ color: 0x6b3226, side: THREE.BackSide })

export function mesh(geo, color, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, typeof color === 'object' ? color : mat(color))
  m.position.set(x, y, z)
  m.castShadow = m.receiveShadow = !m.material.isMeshBasicMaterial
  return m
}
// Rincian mengikuti ukuran benda: butir kecil cukup beberapa sisi.
let detail = 1
const sides = (r, most) => Math.max(6, Math.round(Math.min(most, 8 + 24 * Math.sqrt(r)) * detail))
// Untuk tokoh pendukung: lebih sederhana dan tanpa garis tepi.
export function coarse(build) {
  detail = 0.62
  try {
    return build()
  } finally {
    detail = 1
  }
}
export function ball(r, c, x, y, z) {
  const n = sides(r, 26)
  return mesh(new THREE.SphereGeometry(r, n, Math.ceil(n * 0.7)), c, x, y, z)
}
export const box = (w, h, d, c, x, y, z) =>
  mesh(new RoundedBoxGeometry(w, h, d, 1, Math.min(0.1, Math.min(w, h, d) * 0.3)), c, x, y, z)
export const cyl = (rt, rb, h, c, x, y, z, seg = sides(Math.max(rt, rb), 24)) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), c, x, y, z)
export const cone = (r, h, c, x, y, z, seg = sides(r, 24)) => mesh(new THREE.ConeGeometry(r, h, seg), c, x, y, z)
export const capsule = (r, len, c, x, y, z) => mesh(new THREE.CapsuleGeometry(r, len, 3, sides(r, 16)), c, x, y, z)
// Bentuk putar dari daftar [jari-jari, tinggi], dari bawah ke atas.
export const lathe = (points, c) => mesh(new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), Math.round(28 * detail)), c)
export const hoop = (r, tube, c, x, y, z) => mesh(new THREE.TorusGeometry(r, tube, 6, Math.round(30 * detail)), c, x, y, z)

// Garis tepi: salinan sedikit lebih besar yang hanya digambar sisi belakangnya.
export function outlined(m, thick = 0.018) {
  if (detail < 1) return m
  m.geometry.computeBoundingBox()
  const box3 = m.geometry.boundingBox
  const size = box3.getSize(new THREE.Vector3())
  const center = box3.getCenter(new THREE.Vector3())
  const hull = new THREE.Mesh(m.geometry, ink)
  hull.scale.set(1 + (2 * thick) / size.x, 1 + (2 * thick) / size.y, 1 + (2 * thick) / size.z)
  // Bentuk yang titik tengahnya bukan di nol (bentuk putar) tetap diperbesar di tempat.
  hull.position.set(center.x * (1 - hull.scale.x), center.y * (1 - hull.scale.y), center.z * (1 - hull.scale.z))
  m.add(hull)
  return m
}

export function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

// Papan bertulisan. Kertasnya kosong sampai huruf undangan termuat, lalu ditulis satu per satu supaya gerak tidak tersendat.
const written = []
export function textTexture(w, h, draw) {
  const t = canvasTexture(w, h, (g) => {
    g.fillStyle = '#fff3d9'
    g.fillRect(0, 0, w, h)
  })
  t.userData.redraw = () => {
    const g = t.image.getContext('2d')
    g.clearRect(0, 0, w, h)
    draw(g, w, h)
    t.needsUpdate = true
  }
  written.push(t.userData.redraw)
  return t
}
export async function rewrite() {
  for (const draw of written) {
    draw()
    await new Promise((next) => setTimeout(next, 30))
  }
}

// Benda diam digabung per bahan supaya ringan digambar di HP.
// Warna polos dipindah ke titik-titik bentuk, jadi banyak warna cukup sekali gambar.
const painted = new Map()
function paint(m) {
  if (m.map || m.transparent || m.vertexColors || m.userData.live) return m
  const key = `${m.type}${m.side}${m.fog}${m.gradientMap?.uuid}`
  if (!painted.has(key)) {
    const { side, fog, gradientMap } = m
    painted.set(key, m.isMeshToonMaterial ? new THREE.MeshToonMaterial({ vertexColors: true, side, fog, gradientMap }) : new THREE.MeshBasicMaterial({ vertexColors: true, side, fog }))
  }
  return painted.get(key)
}

export function merge(group) {
  group.updateMatrixWorld(true)
  const buckets = new Map()
  group.traverse((o) => {
    if (!o.isMesh) return
    const material = paint(o.material)
    const key = `${material.uuid}${o.castShadow}${o.receiveShadow}`
    if (!buckets.has(key)) buckets.set(key, { o, material, geos: [] })
    const geo = new THREE.BufferGeometry().copy(o.geometry) // clone() membangun bentuk bawaannya dulu, lalu membuangnya
    // Titik dipakai bersama antar sisi, jadi HP menghitung jauh lebih sedikit titik.
    if (!geo.index) geo.setIndex([...Array(geo.attributes.position.count).keys()])
    if (material !== o.material) {
      const n = geo.attributes.position.count
      const { r, g, b } = o.material.color
      geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).map((_, i) => [r, g, b][i % 3]), 3))
    }
    buckets.get(key).geos.push(geo.applyMatrix4(o.matrixWorld))
  })
  const out = new THREE.Group()
  for (const { o, material, geos } of buckets.values()) {
    const m = new THREE.Mesh(mergeGeometries(geos), material)
    m.castShadow = o.castShadow
    m.receiveShadow = o.receiveShadow
    out.add(m)
  }
  return out
}
