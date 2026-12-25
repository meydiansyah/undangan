// Partner yang berjalan di samping pemain. Bila sisinya terhalang dan ia tertinggal, ia menyusul lewat jejak pemain, yang pasti bisa dilalui.
import { langkah } from './move.js'

export const SISI = 1.5 // cukup lebar supaya kepala, topi, dan tanduk tikuluak tidak bersinggungan
const jarak = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)

export function createPasangan() {
  let jejak = []
  let menyusul = false
  let diam = true
  return {
    // Tempat di samping pemain yang menghadap `hadap`, di sisi yang lebih dekat dengan partner.
    samping(at, hadap, me) {
      const [x, z] = [Math.cos(hadap), -Math.sin(hadap)]
      const s = me && (me.x - at.x) * x + (me.z - at.z) * z < 0 ? -1 : 1
      return { x: at.x + x * SISI * s, z: at.z + z * SISI * s }
    },
    // Letak partner berikutnya. me dan at: { x, z }.
    ikut(me, at, hadap, dt, colliders) {
      const jauh = jarak(me, at)
      if (jauh > 9) jejak = []
      if (!jejak.length || jarak(jejak.at(-1), at) > 0.3) jejak.push({ x: at.x, z: at.z })
      if (jejak.length > 60) jejak.shift()
      if (jauh > 9) return langkah(at, this.samping(at, hadap).x - at.x, this.samping(at, hadap).z - at.z, colliders) // pemain berpindah tempat lewat menu
      menyusul = jauh > (menyusul ? 1.5 : 2.6)
      const laju = Math.min(10, 3 + jauh * 2.6) * dt
      if (menyusul) {
        let n = 0
        jejak.forEach((p, i) => jarak(p, me) < jarak(jejak[n], me) && (n = i))
        const to = jejak[Math.min(n + 1, jejak.length - 1)]
        const d = jarak(to, me)
        const k = d ? Math.min(1, laju / d) : 0
        return { x: me.x + (to.x - me.x) * k, z: me.z + (to.z - me.z) * k }
      }
      const to = this.samping(at, hadap, me)
      const d = jarak(to, me)
      // Sudah dekat dengan tempatnya: tidak usah bergeser sedikit-sedikit.
      if (d < (diam ? 0.6 : 0.08)) {
        diam = true
        return me
      }
      diam = false
      const k = Math.min(1, Math.min(laju, d * 7 * dt) / d)
      return langkah(me, (to.x - me.x) * k, (to.z - me.z) * k, colliders)
    },
  }
}
