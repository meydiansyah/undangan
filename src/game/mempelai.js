// Ciri wajah Nia dan Riski dari foto mereka: hijab yang membingkai wajah, rambut klimis yang diikat, kumis tipis, dan senyum lebar.
import * as THREE from 'three'
import { mesh, mat, ball, hoop, outlined } from './toon.js'

const RAMBUT = 0x1d1412

// Rambut Riski: disisir licin ke belakang, belahan tipis, cambang, lalu cepol kecil.
export function rambutRiski() {
  const g = new THREE.Group()
  const atas = mesh(new THREE.SphereGeometry(0.592, 26, 14, 0, Math.PI * 2, 0, 0.98), RAMBUT)
  atas.rotation.x = -0.3 // garis rambutnya mundur dari dahi
  g.add(atas, mesh(new THREE.SphereGeometry(0.59, 24, 12, Math.PI * 0.96, Math.PI * 1.08, 0.7, 1.3), RAMBUT))
  // Alur sisir.
  for (const x of [-0.3, -0.15, 0, 0.15, 0.3]) {
    const alur = mesh(new THREE.TorusGeometry(Math.sqrt(0.592 ** 2 - x * x) + 0.004, 0.012, 5, 18, 1.5), 0x3a2a24, x, 0, 0)
    alur.rotation.set(0, -Math.PI / 2, 0)
    alur.rotateZ(1.02)
    g.add(alur)
  }
  g.add(mesh(new THREE.SphereGeometry(0.589, 24, 8, Math.PI * 0.87, Math.PI * 1.26, 0.6, 0.86), RAMBUT)) // pelipis sampai depan telinga
  const cepol = outlined(ball(0.2, RAMBUT, 0, 0.17, -0.7))
  const ikat = hoop(0.12, 0.035, 0x5a1216, 0, 0.15, -0.55)
  g.add(cepol, ikat)
  return g
}

// Kerudung yang membingkai wajah dengan rapat, dari kain baju adatnya.
export function hijabNia(kain) {
  const tudung = new THREE.SphereGeometry(0.62, 28, 16, 0, Math.PI * 2, 0, 2.12)
  tudung.rotateX(-Math.PI / 2) // bukaannya menghadap depan
  const tepi = outlined(hoop(0.475, 0.062, kain, 0, -0.02, 0.33))
  tepi.scale.y = 1.04
  return [mesh(tudung, kain), tepi]
}

// Kumis tipis dan janggut pendek. titik(x, y, angkat) menghasilkan letak di permukaan wajah.
export function kumis(curve, titik) {
  const bahan = mat(0x4a332b)
  return [
    ...[-1, 1].map((s) => curve([titik(0.02 * s, -0.17, 0.01), titik(0.07 * s, -0.17, 0.011), titik(0.12 * s, -0.195, 0.008)], 0.011, bahan)),
    curve([titik(-0.03, -0.38, 0.006), titik(0, -0.39, 0.008), titik(0.03, -0.38, 0.006)], 0.012, bahan),
  ]
}
