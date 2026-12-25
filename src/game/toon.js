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
const sides = (r, most) => (r < 0.05 ? (detail < 1 ? 6 : 8) : Math.max(6, Math.round(Math.min(most, 8 + 24 * Math.sqrt(r)) * detail)))
// Untuk tokoh pendukung: lebih sederhana dan tanpa garis tepi.
export function coarse(build) {
  detail = 0.62
  try {
    return build()
  } finally {
    detail = 1
  }
}
const bulatan = new Map() // bola seukuran cukup dihitung sekali
export function ball(r, c, x, y, z) {
  const n = sides(r, 26)
  const key = `${r}/${n}`
  if (!bulatan.has(key)) bulatan.set(key, new THREE.SphereGeometry(r, n, Math.ceil(n * 0.7)))
  return mesh(bulatan.get(key), c, x, y, z)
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

// Kelompok yang isinya baru dibangun saat pertama kali ditampilkan, untuk benda milik adat yang belum dipilih.
export function nanti(bangun) {
  const g = new THREE.Group()
  g.userData.bangun = () => {
    delete g.userData.bangun
    g.add(...[bangun()].flat())
  }
  return g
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
  if (siap) t.userData.redraw() // dibangun belakangan, hurufnya sudah ada
  return t
}
let siap = false
// Dengan `arab`, hanya papan yang memuat tulisan Arab.
export async function rewrite(arab) {
  siap = true
  for (const draw of written) {
    if (arab && !draw.arab?.()) continue
    draw()
    await new Promise((next) => setTimeout(next, 30))
  }
}

// Angin dari barat. Hembusannya merambat melintasi halaman, jadi bendera, daun, dan rumput membungkuk bergiliran.
// Dihitung kartu grafis: tiap titik hanya membawa angka 'sway', yaitu sejauh apa ia terdorong (0 = kaku).
export const wind = { value: 0 }
export const gust = (t, x, z) => 0.5 + 0.5 * Math.sin(t * 0.8 - x * 0.14 + z * 0.05) * Math.sin(t * 0.37 - x * 0.05 + 1) // rumus yang sama dengan di bawah
export function windy(material) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.wind = wind
    shader.vertexShader = `attribute float sway;\nuniform float wind;\n${shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
      if (sway > 0.0) {
        mat4 place = modelMatrix;
        #ifdef USE_INSTANCING
          place = modelMatrix * instanceMatrix;
        #endif
        vec3 at = (place * vec4(position, 1.0)).xyz;
        float gust = 0.5 + 0.5 * sin(wind * 0.8 - at.x * 0.14 + at.z * 0.05) * sin(wind * 0.37 - at.x * 0.05 + 1.0);
        float flutter = sin(wind * 3.4 - at.x * 1.6 + at.y * 1.3 + at.z * 0.7);
        vec3 push = sway * vec3(0.7 * gust + 0.2 * flutter, -0.15 * gust, 0.75 * flutter * (0.35 + gust));
        transformed += transpose(mat3(place)) * push / dot(place[0].xyz, place[0].xyz);
      }`,
    )}`
  }
  return material
}
// Menandai benda lentur. weight(x, y, z) menerima titik pada bentuk aslinya.
export function flexible(m, weight) {
  m.userData.sway = weight
  return m
}

// Benda diam digabung per bahan supaya ringan digambar di HP.
// Warna polos dipindah ke titik-titik bentuk, jadi banyak warna cukup sekali gambar.
const painted = new Map()
function paint(m) {
  if (m.map || m.transparent || m.vertexColors || m.userData.live) return m
  const key = `${m.type}${m.side}${m.fog}${m.gradientMap?.uuid}`
  if (!painted.has(key)) {
    const { side, fog, gradientMap } = m
    painted.set(key, windy(m.isMeshToonMaterial ? new THREE.MeshToonMaterial({ vertexColors: true, side, fog, gradientMap }) : new THREE.MeshBasicMaterial({ vertexColors: true, side, fog })))
  }
  return painted.get(key)
}

// Bahan untuk badan bertulang dan untuk benda berulang disalin tersendiri: bila dipakai bersama benda biasa,
// kartu grafis berganti program tiap kali berpindah benda.
const salinan = { tulang: new Map(), ulang: new Map() }
export function khusus(jenis, material) {
  const list = salinan[jenis]
  if (!list.has(material)) {
    const copy = material.clone()
    copy.onBeforeCompile = material.onBeforeCompile
    list.set(material, copy)
  }
  return list.get(material)
}

// Semua kain, kulit, dan mata tokoh memakai satu bahan: tiap corak menempati satu petak pada satu gambar besar,
// dan petak pertama putih untuk warna polos. Dengan begitu satu tokoh cukup sekali gambar.
const KOLOM = 8
const BARIS = 4
const PETAK = 256
let lembar
let baju
const petak = new Map()
function badanSatu(m) {
  if (m.transparent || m.side !== THREE.FrontSide) return null
  if (!lembar) {
    lembar = canvasTexture(KOLOM * PETAK, BARIS * PETAK, (g) => {
      g.fillStyle = '#fff'
      g.fillRect(0, 0, PETAK, PETAK)
    })
    baju = new THREE.MeshToonMaterial({ vertexColors: true, map: lembar, gradientMap: steps })
    petak.set(null, 0)
  }
  const map = m.map ?? null
  if (!petak.has(map)) {
    const n = petak.size
    if (n === KOLOM * BARIS) return null // lembar penuh: digambar tersendiri seperti biasa
    petak.set(map, n)
    lembar.image.getContext('2d').drawImage(map.image, (n % KOLOM) * PETAK, Math.floor(n / KOLOM) * PETAK, PETAK, PETAK)
    lembar.needsUpdate = true
  }
  return baju
}
function pindahPetak(geo, map) {
  const n = petak.get(map ?? null)
  const uv = geo.attributes.uv
  const tepi = 0.012 // supaya petak tetangga tidak merembes
  const muat = (v) => tepi + Math.min(1, Math.max(0, v)) * (1 - 2 * tepi)
  for (let i = 0; i < uv.count; i++) {
    const u = map ? muat(uv.getX(i)) : 0.5
    const v = map ? muat(uv.getY(i)) : 0.5
    uv.setXY(i, ((n % KOLOM) + u) / KOLOM, 1 - (Math.floor(n / KOLOM) + 1 - v) / BARIS)
  }
}

// Dengan `tulang` (kelompok yang bergerak sendiri: kepala, lengan, kaki), semuanya tetap satu benda
// dan kartu grafis yang menggerakkan tiap bagiannya. `bola` = [tinggi tengah, jari-jari], untuk memeriksa apakah ia tampak di layar.
export function merge(group, tulang, bola) {
  group.updateMatrixWorld(true)
  const letak = new THREE.Matrix4()
  const buckets = new Map()
  group.traverse((o) => {
    if (!o.isMesh) return
    const satu = tulang && badanSatu(o.material)
    const material = satu || (tulang ? khusus('tulang', paint(o.material)) : paint(o.material))
    const key = `${material.uuid}${o.castShadow}${o.receiveShadow}`
    if (!buckets.has(key)) buckets.set(key, { o, material, geos: [] })
    const geo = new THREE.BufferGeometry().copy(o.geometry) // clone() membangun bentuk bawaannya dulu, lalu membuangnya
    // Titik dipakai bersama antar sisi, jadi HP menghitung jauh lebih sedikit titik.
    const { count } = geo.attributes.position
    if (!geo.index) geo.setIndex(new THREE.BufferAttribute(new Uint16Array(count).map((_, i) => i), 1))
    if (!geo.attributes.sway) {
      const weight = o.userData.sway ?? o.parent?.userData.sway // garis tepi mengikuti bendanya
      const at = geo.attributes.position
      geo.setAttribute('sway', new THREE.BufferAttribute(weight ? new Float32Array(count).map((_, i) => Math.max(0, weight(at.getX(i), at.getY(i), at.getZ(i)))) : new Float32Array(count), 1))
    }
    if (satu) pindahPetak(geo, o.material.map)
    if (material.vertexColors && !geo.attributes.color) {
      const { r, g, b } = o.material.color
      const warna = new Float32Array(count * 3)
      for (let i = 0; i < warna.length; i += 3) {
        warna[i] = r
        warna[i + 1] = g
        warna[i + 2] = b
      }
      geo.setAttribute('color', new THREE.BufferAttribute(warna, 3))
    }
    if (tulang) {
      let bone = o.parent
      while (!tulang.includes(bone)) bone = bone.parent
      const nomor = new Uint8Array(count * 4)
      const bobot = new Uint8Array(count * 4)
      for (let i = 0; i < nomor.length; i += 4) {
        nomor[i] = tulang.indexOf(bone)
        bobot[i] = 255
      }
      geo.setAttribute('skinIndex', new THREE.BufferAttribute(nomor, 4))
      geo.setAttribute('skinWeight', new THREE.BufferAttribute(bobot, 4, true))
      letak.copy(bone.matrixWorld).invert().multiply(o.matrixWorld)
    }
    buckets.get(key).geos.push(geo.applyMatrix4(tulang ? letak : o.matrixWorld))
  })
  const out = new THREE.Group()
  const rangka = tulang && new THREE.Skeleton(tulang, tulang.map(() => new THREE.Matrix4()))
  for (const { o, material, geos } of buckets.values()) {
    const m = tulang ? new THREE.SkinnedMesh(mergeGeometries(geos), material) : new THREE.Mesh(mergeGeometries(geos), material)
    if (tulang) {
      m.bind(rangka, new THREE.Matrix4())
      m.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, bola[0], 0), bola[1])
    }
    m.matrixAutoUpdate = false // letaknya di dalam kelompok tidak pernah berubah
    m.castShadow = o.castShadow
    m.receiveShadow = o.receiveShadow
    out.add(m)
  }
  return out
}
