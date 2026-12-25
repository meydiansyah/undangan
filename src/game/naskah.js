// Isi tiap tempat dan cara menuliskannya di papan. Naskah yang sama dibacakan ke pembaca layar.
import { couple, verse, story, gallery, events, gift, closing } from '../lib/config.js'

const hariLagi = () => Math.max(0, Math.ceil((new Date(events.countdownTo).getTime() - Date.now()) / 86400000))
const acara = (e) => [['judul', e.name], ['besar', `${e.date} ${e.month}`], ['isi', e.day], ['isi', e.time]]

// Daftar [gaya, teks] untuk bagian ke-i dari sebuah tempat.
export function naskah(id, i, guest) {
  if (id === 'gerbang') return [['arab', couple.salamArab], ['tebal', `Selamat datang, ${guest}.`], ['isi', couple.opening], ['nama', `${couple.bride} & ${couple.groom}`]]
  if (id === 'mempelai') {
    const p = i ? couple.groomPerson : couple.bridePerson
    return [['judul', p.name], ['isi', p.parents]]
  }
  if (id === 'acara') {
    if (i) return acara(i === 1 ? events.akad : events.resepsi)
    const left = hariLagi()
    return [['judul', 'Hari Bahagia'], ['raksasa', `${events.akad.date} · ${events.resepsi.date}`], ['besar', events.akad.month], ...(left ? [['isi', `${left} hari lagi`]] : [])]
  }
  if (id === 'ayat') return [['arab', verse.arab], ['isi', verse.id.replaceAll('\u00ad', '')], ['tebal', verse.source]]
  if (id === 'kisah') return [['judul', ['2021', 'Bertemu lagi', '2024'][i]], ['isi', story.paragraphs[i]]]
  if (id === 'galeri') return [['isi', i ? gallery[i - 1].alt : 'Ketuk foto untuk melihat lebih dekat.']]
  if (id === 'lokasi') return [['isi', events.place]]
  if (id === 'hadiah') {
    if (!i) return [['judul', 'Amplop Digital'], ['isi', gift.intro[1].replace('cashless', 'nontunai')]]
    const a = gift.accounts[i - 1]
    return [['judul', a.bank], ['tebal', a.number], ['isi', `a.n. ${a.holder}`]]
  }
  if (id === 'prasmanan') return [['judul', 'Prasmanan'], ['isi', 'Ketuk hidangan untuk mengambil.']]
  if (id === 'penutup') return [['isi', closing.text], ['nama', `${couple.bride} & ${couple.groom}`]]
  return []
}

// Gaya huruf: [ukuran, jarak baris, warna, huruf].
const GAYA = {
  judul: [58, 1.12, '#b3262b', (s) => `700 ${s}px "Cormorant Variable", Georgia, serif`],
  besar: [70, 1.1, '#5a1216', (s) => `600 ${s}px "Cormorant Variable", Georgia, serif`],
  raksasa: [190, 0.95, '#5a1216', (s) => `600 ${s}px "Cormorant Variable", Georgia, serif`],
  isi: [40, 1.36, '#43120f', (s) => `400 ${s}px "Jost Variable", system-ui, sans-serif`],
  tebal: [42, 1.3, '#5a1216', (s) => `600 ${s}px "Jost Variable", system-ui, sans-serif`],
  arab: [54, 1.75, '#43120f', (s) => `400 ${s}px Amiri, serif`],
  nama: [92, 1.2, '#b3262b', (s) => `400 ${s}px "Pinyon Script", cursive`],
}
export const HURUF = Object.values(GAYA).map(([, , , font]) => font(40))

export function tulis(g, w, h, blocks) {
  g.fillStyle = '#fff3d9'
  g.fillRect(0, 0, w, h)
  g.strokeStyle = '#d9a93f'
  g.lineWidth = 5
  g.strokeRect(15, 15, w - 30, h - 30)
  // Sudut berbentuk ketupat, meniru ukiran di bingkai pelaminan.
  g.fillStyle = '#b3262b'
  for (const x of [15, w - 15]) {
    for (const y of [15, h - 15]) {
      g.save()
      g.translate(x, y)
      g.rotate(Math.PI / 4)
      g.fillRect(-9, -9, 18, 18)
      g.restore()
    }
  }
  // Lebar tulisan sebanding dengan ukurannya, jadi cukup diukur sekali untuk semua percobaan ukuran.
  const lebar = new Map()
  const ukur = (gaya, text) => {
    const key = gaya + text
    if (!lebar.has(key)) {
      g.font = GAYA[gaya][3](GAYA[gaya][0])
      lebar.set(key, g.measureText(text).width)
    }
    return lebar.get(key)
  }
  const lay = (k) => {
    const lines = []
    let y = 0
    blocks.forEach(([gaya, text], n) => {
      const [size, lead, color, font] = GAYA[gaya]
      if (n) y += 18 * k
      let line = ''
      const push = () => {
        y += size * lead * k
        lines.push({ text: line, y: y - size * lead * k * 0.5, font: font(size * k), color, rtl: gaya === 'arab' })
      }
      for (const word of text.split(' ')) {
        const longer = line ? `${line} ${word}` : word
        if (line && ukur(gaya, longer) * k > w - 84) {
          push()
          line = word
        } else line = longer
      }
      push()
    })
    return { lines, height: y }
  }
  // Dikecilkan sampai muat di papan.
  let k = 1.15
  let page = lay(k)
  while (page.height > h - 56 && k > 0.4) page = lay((k -= 0.03))
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  for (const { text, y, font, color, rtl } of page.lines) {
    g.direction = rtl ? 'rtl' : 'ltr'
    g.font = font
    g.fillStyle = color
    g.fillText(text, w / 2, (h - page.height) / 2 + y, w - 60)
  }
}
