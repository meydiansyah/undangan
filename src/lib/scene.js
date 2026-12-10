// Kelir wayang: siluet gonjong dan kayon berlapis, disinari satu lampu hangat yang bergeser
// mengikuti scroll. Debu emas melayang pelan. Satu canvas fixed di belakang halaman.
import * as THREE from 'three'
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js'
import { gsap } from 'gsap'
import { gonjongRow, rumahGadangRow, KAYON_WAYANG } from './ornaments.js'

const GOLD = 0xe3b04c
const CAM_Z = 14
const FOV = 40
const GLOW_Z = -12

// Siluet dari path SVG: origin di tengah-bawah, tinggi 1, y ke atas.
function silhouette(d, fillColor, lineOpacity = 0.75) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`
  const paths = new SVGLoader().parse(svg).paths
  const shapes = paths.flatMap((p) => SVGLoader.createShapes(p))
  const geo = new THREE.ShapeGeometry(shapes)
  geo.computeBoundingBox()
  const { min, max } = geo.boundingBox
  const h = max.y - min.y
  const cx = (min.x + max.x) / 2
  const norm = (x, y) => [(x - cx) / h, (max.y - y) / h]

  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const [x, y] = norm(pos.getX(i), pos.getY(i))
    pos.setXY(i, x, y)
  }
  pos.needsUpdate = true

  const group = new THREE.Group()
  group.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: fillColor, side: THREE.DoubleSide })))
  for (const shape of shapes.flatMap((sh) => [sh, ...sh.holes])) {
    const pts = shape.getPoints(24).map((p) => new THREE.Vector3(...norm(p.x, p.y), 0.001))
    group.add(
      new THREE.LineLoop(
        new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: lineOpacity }),
      ),
    )
  }
  return { group, aspect: (max.x - min.x) / h }
}

// Pita pucuk rebung menggantung di tepi atas. Lebar total n, tinggi segitiga 1.2.
function rebungBand(n, fillColor) {
  const shape = new THREE.Shape()
  const zig = []
  shape.moveTo(0, 0)
  for (let i = 0; i < n; i++) {
    shape.lineTo(i + 0.5, -1.2)
    shape.lineTo(i + 1, 0)
    zig.push(new THREE.Vector3(i, 0, 0.001), new THREE.Vector3(i + 0.5, -1.2, 0.001))
  }
  zig.push(new THREE.Vector3(n, 0, 0.001))
  shape.lineTo(n, 0.3)
  shape.lineTo(0, 0.3)
  const g = new THREE.Group()
  g.add(new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshBasicMaterial({ color: fillColor, side: THREE.DoubleSide })))
  g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(zig), new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0.4 })))
  g.position.x = -n / 2
  const wrap = new THREE.Group()
  wrap.add(g)
  return wrap
}

function radialTexture(stops) {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const x = c.getContext('2d')
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128)
  stops.forEach(([o, col]) => g.addColorStop(o, col))
  x.fillStyle = g
  x.fillRect(0, 0, 256, 256)
  return new THREE.CanvasTexture(c)
}

export function createScene(canvas, { reduced = false } = {}) {
  let renderer
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' })
  } catch {
    return null
  }
  renderer.setClearColor(0x000000, 0)
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100)
  camera.position.set(0, 0, CAM_Z)
  const small = Math.min(innerWidth, innerHeight) < 600

  // Layar kelir yang menyala di belakang siluet.
  const glowTex = radialTexture([
    [0, 'rgba(210,120,60,0.4)'],
    [0.45, 'rgba(150,60,25,0.18)'],
    [1, 'rgba(60,10,10,0)'],
  ])
  const glow = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
  )
  glow.position.z = GLOW_Z
  scene.add(glow)

  // Siluet berlapis. hf = tinggi (pecahan tinggi layar), wf = lebar maksimum (pecahan lebar layar).
  const layers = [
    { ...silhouette(rumahGadangRow(3), 0x241008, 0.22), z: -7, hf: 0.24, hfS: 0.13, wf: 0.9, ax: 0.2, par: 1.2 },
    { ...silhouette(KAYON_WAYANG, 0x140a08, 0.3), z: -3.5, hf: 0.5, hfS: 0.2, wf: 0.4, ax: 0.74, axS: 1.02, par: 2.2 },
    { ...silhouette(gonjongRow(3), 0x140a08, 0.3), z: -1.5, hf: 0.24, hfS: 0.1, wf: 0.7, ax: 0.62, axS: -0.5, par: 3 },
  ]
  for (const l of layers) {
    l.group.position.z = l.z
    scene.add(l.group)
  }
  // Cahaya blencong: nyala hangat di badan kayon, ikut bergeser bersama siluetnya.
  const flame = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({
      map: radialTexture([[0, 'rgba(255,190,100,1)'], [0.4, 'rgba(210,110,40,0.45)'], [1, 'rgba(120,40,10,0)']]),
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  )
  flame.position.set(0, 0.45, 0.01)
  flame.scale.setScalar(0.9)
  layers[1].group.add(flame)

  const band = rebungBand(48, 0x140a08)
  band.position.z = 0
  scene.add(band)

  // Debu emas.
  const N = small ? 110 : 260
  const dustPos = new Float32Array(N * 3)
  const dustSpeed = new Float32Array(N)
  for (let i = 0; i < N; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 18
    dustPos[i * 3 + 1] = (Math.random() - 0.5) * 16
    dustPos[i * 3 + 2] = -6 + Math.random() * 10
    dustSpeed[i] = 0.15 + Math.random() * 0.35
  }
  const dustGeo = new THREE.BufferGeometry()
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3))
  const dustMat = new THREE.PointsMaterial({
    map: radialTexture([[0, 'rgba(255,224,150,1)'], [0.4, 'rgba(227,176,76,0.6)'], [1, 'rgba(227,176,76,0)']]),
    color: 0xffffff,
    size: small ? 0.16 : 0.13,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  const dust = new THREE.Points(dustGeo, dustMat)
  scene.add(dust)

  // Keadaan yang dianimasikan: 0 = tirai tertutup, 1 = terbuka.
  const state = { open: reduced ? 1 : 0 }
  let aspect = 1
  let scrollP = 0
  let scrollV = 0
  let lastY = scrollY
  const pointer = { x: 0, y: 0, cx: 0, cy: 0 }
  const clock = new THREE.Clock()
  let raf = 0
  let lastW = 0
  let lastH = 0

  const viewH = (z) => 2 * Math.tan((FOV * Math.PI) / 360) * (CAM_Z - z)

  function place() {
    const vhG = viewH(GLOW_Z)
    glow.scale.set(vhG * aspect * 1.4, vhG * 1.4, 1)
    for (const l of layers) {
      const vh = viewH(l.z)
      const vw = vh * aspect
      const portrait = aspect < 0.8
      const hf = portrait ? (l.hfS ?? l.hf) : l.hf
      const ax = portrait ? (l.axS ?? l.ax) : l.ax
      const s = Math.min(hf * vh, (l.wf * vw) / l.aspect)
      l.group.scale.set(s, s, 1)
      l.baseX = ax * (vw / 2)
      l.baseY = -vh / 2
      l.group.position.set(l.baseX, l.baseY, l.z)
    }
    const vh0 = viewH(0)
    const s = (vh0 * aspect * 1.15) / 48
    band.scale.set(s, s, 1)
    band.position.y = vh0 / 2
    dust.scale.set(Math.max(0.5, aspect / 1.4), 1, 1)
  }

  function resize() {
    const w = innerWidth
    const h = innerHeight
    if (w === lastW && Math.abs(h - lastH) < 150) return
    lastW = w
    lastH = h
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75))
    renderer.setSize(w, h, false)
    aspect = w / h
    camera.aspect = aspect
    camera.updateProjectionMatrix()
    place()
    draw()
  }

  function update(dt, t) {
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight)
    const target = Math.min(1, Math.max(0, scrollY / max))
    scrollP += (target - scrollP) * Math.min(1, dt * 4)
    scrollV += ((scrollY - lastY) - scrollV) * Math.min(1, dt * 6)
    lastY = scrollY
    applyScroll(t)

    pointer.cx += (pointer.x - pointer.cx) * Math.min(1, dt * 3)
    pointer.cy += (pointer.y - pointer.cy) * Math.min(1, dt * 3)
    camera.position.set(pointer.cx * 0.8, pointer.cy * 0.5, CAM_Z + (1 - state.open) * 3)
    camera.lookAt(0, 0, 0)

    const p = dustGeo.attributes.position
    const wind = Math.max(-1.5, Math.min(1.5, scrollV * 0.02))
    for (let i = 0; i < N; i++) {
      let y = p.getY(i) + (dustSpeed[i] + wind) * dt
      let x = p.getX(i) + Math.sin(t * 0.3 + i) * 0.003
      if (y > 8) y = -8
      if (y < -8) y = 8
      p.setXY(i, x, y)
    }
    p.needsUpdate = true
  }

  // Lampu dan siluet bergeser mengikuti posisi scroll (juga dipakai saat reduced-motion).
  function applyScroll(t = 0) {
    const vhG = viewH(GLOW_Z)
    glow.position.x = Math.sin(scrollP * 7 + t * 0.12) * vhG * aspect * 0.28
    glow.position.y = (0.18 - scrollP * 0.36) * vhG
    // Terang maksimum dibatasi agar teks emas kecil tetap lolos kontras 4.5:1.
    glow.material.opacity = 0.15 + state.open * 0.6
    dustMat.opacity = state.open * 0.85
    // Nyala berkedip pelan; diam saat reduced-motion (t = 0 hanya dari onScrollStatic).
    flame.material.opacity = state.open * (reduced ? 0.3 : 0.3 + 0.08 * Math.sin(t * 7) + 0.05 * Math.sin(t * 13.3))
    for (const l of layers) {
      l.group.position.x = l.baseX + Math.sin(scrollP * 5) * l.par * 0.12
      l.group.position.y = l.baseY - scrollP * l.par * 0.2
    }
  }

  function draw() {
    renderer.render(scene, camera)
  }

  function loop() {
    raf = requestAnimationFrame(loop)
    if (document.hidden) {
      clock.getDelta()
      return
    }
    const dt = Math.min(clock.getDelta(), 0.05)
    update(dt, clock.elapsedTime)
    draw()
  }

  const onPointer = (e) => {
    pointer.x = (e.clientX / innerWidth - 0.5) * 2
    pointer.y = -(e.clientY / innerHeight - 0.5) * 2
  }
  const onScrollStatic = () => {
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight)
    scrollP = Math.min(1, Math.max(0, scrollY / max))
    applyScroll()
    draw()
  }
  const onLost = (e) => e.preventDefault()

  addEventListener('resize', resize)
  canvas.addEventListener('webglcontextlost', onLost)
  if (reduced) {
    addEventListener('scroll', onScrollStatic, { passive: true })
  } else {
    addEventListener('pointermove', onPointer, { passive: true })
    loop()
  }
  resize()
  if (reduced) onScrollStatic()

  return {
    open() {
      if (reduced) {
        state.open = 1
        onScrollStatic()
        return Promise.resolve()
      }
      return new Promise((done) =>
        gsap.to(state, { open: 1, duration: 2.6, ease: 'power2.inOut', onComplete: done }),
      )
    },
    dispose() {
      cancelAnimationFrame(raf)
      removeEventListener('resize', resize)
      removeEventListener('pointermove', onPointer)
      removeEventListener('scroll', onScrollStatic)
      canvas.removeEventListener('webglcontextlost', onLost)
      scene.traverse((o) => {
        o.geometry?.dispose()
        const m = o.material
        if (m) {
          m.map?.dispose()
          m.dispose()
        }
      })
      renderer.dispose()
    },
  }
}
