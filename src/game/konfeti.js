// Konfeti kertas: menyembur, melayang sambil berputar, lalu rebah sebentar di tanah.
import * as THREE from 'three'

const N = 240
const WARNA = {
  minang: [0xb3262b, 0xf6c453, 0x2f8f5b, 0xfff3d9, 0xe8566f],
  jawa: [0xf6c453, 0x8a5a2e, 0x2f8f6b, 0xfff3d9, 0xe8566f],
}

export function konfeti(scene) {
  const inst = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.2, 0.12), new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, emissive: 0x3a2a1a }), N)
  inst.frustumCulled = false
  inst.visible = false
  scene.add(inst)
  const color = new THREE.Color()
  const dummy = new THREE.Object3D()
  const pool = Array.from({ length: N }, () => ({ p: new THREE.Vector3(), v: new THREE.Vector3(), life: 0, seed: 0, long: false }))
  pool.forEach((_, i) => inst.setColorAt(i, color.set(0xffffff)))
  let next = 0
  let adat = 'minang'
  const add = (x, y, z, vx, vy, vz) => {
    const q = pool[(next = (next + 1) % N)]
    q.p.set(x, y, z)
    q.v.set(vx, vy, vz)
    q.life = 4 + Math.random() * 2
    q.seed = Math.random() * 100
    q.long = next % 6 === 0 // sebagian berupa pita
    inst.setColorAt(next, color.set(WARNA[adat][next % 5]))
    inst.instanceColor.needsUpdate = true
    inst.visible = true
  }
  const r = (v) => (Math.random() - 0.5) * v
  return {
    setAdat: (id) => (adat = id),
    // Dua penyembur di kiri dan kanan, mengarah ke atas dan ke tengah.
    sembur({ x, z }, lebar = 2.4, n = 44) {
      for (const s of [-1, 1]) for (let i = 0; i < n; i++) add(x + s * lebar, 0.5, z + 0.4, -s * (2 + Math.random() * 7), 9 + Math.random() * 9, r(6))
    },
    // Taburan pelan dari atas.
    tabur({ x, z }) {
      add(x + r(7), 5 + r(1), z + r(6), r(2), 0, r(2))
    },
    update(dt) {
      if (!inst.visible) return
      let alive = false
      const drag = Math.exp(-2.8 * dt)
      pool.forEach((q, i) => {
        q.life -= dt
        const on = q.life > 0
        alive ||= on
        if (on && q.p.y > 0.07) {
          q.v.multiplyScalar(drag)
          q.v.y -= 4.6 * dt
          q.p.addScaledVector(q.v, dt)
          q.p.x += Math.sin(q.life * 5 + q.seed) * dt * 0.9
          dummy.rotation.set(q.life * 6 + q.seed, q.life * 3.7 + q.seed, q.seed)
          if (q.p.y <= 0.07) {
            q.p.y = 0.07
            q.life = Math.min(q.life, 1.6)
          }
        } else dummy.rotation.set(-Math.PI / 2, 0, q.seed)
        dummy.position.copy(q.p)
        const k = on ? Math.min(1, q.life * 2.5) : 0
        dummy.scale.set(q.long ? 0.35 * k : k, q.long ? 4 * k : k, k)
        dummy.updateMatrix()
        inst.setMatrixAt(i, dummy.matrix)
      })
      inst.instanceMatrix.needsUpdate = true
      inst.visible = alive
    },
  }
}
