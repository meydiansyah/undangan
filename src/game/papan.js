// Papan berbingkai emas tempat naskah ditulis. write() mengganti tulisannya.
import * as THREE from 'three'
import { mesh, box, outlined, textTexture } from './toon.js'
import { tulis } from './naskah.js'

// px = lebar kanvasnya: makin kecil, makin besar tulisannya di papan.
export function papan(w, h, blocks, px = 768) {
  const g = new THREE.Group()
  const map = textTexture(px, Math.round((px * h) / w), (c, cw, ch) => tulis(c, cw, ch, blocks))
  map.userData.redraw.arab = () => blocks.some(([gaya]) => gaya === 'arab')
  g.add(outlined(box(w + 0.16, h + 0.16, 0.12, 0xf2bb45, 0, 0, -0.07), 0.035), mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map }), 0, 0, 0.002))
  g.userData.write = (next) => {
    blocks = next
    map.userData.redraw()
  }
  return g
}
