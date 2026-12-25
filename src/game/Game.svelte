<script>
  import { tick } from 'svelte'
  import { couple, events, gift } from '../lib/config.js'
  import { guestName } from '../lib/guest.js'
  import MusicButton from '../lib/MusicButton.svelte'
  import { PLACES, ADAT, KAMERA, SHOTS, MELATI, HIDANGAN, hidangan, tetangga } from './tata.js'
  import { naskah } from './naskah.js'
  import { MediaQuery } from 'svelte/reactivity'
  import { WARNA, KULIT, RAMBUT, BIBIR, KEPALA, BAJU, BAWAH, CORAK, MUKA, MATA, ALIS, MULUT, KUMIS, KACAMATA, HIAS, BADAN, TINGGI, JALAN, TOKOH, dasar, mirip, sah, acak } from './rupa.js'
  import { POSE } from './pose.js'
  import { dorong } from './move.js'
  import { wakeSound, ting, ayam, siapkanAyam, playMusic, susulMusik, pauseMusic, setTune, duck, hear, LAGU } from './sound.js'

  // Dunia 3D diunduh di balik gerbang pembuka (game/index.html).
  let { opening } = $props()

  const guest = guestName()
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  // Dari tombol di undangan digital (?masuk=1): langsung masuk, tanpa memilih karakter dulu.
  const query = new URLSearchParams(location.search)
  const langsung = query.has('masuk')
  query.delete('masuk')
  const classic = query.size ? `/?${query}` : '/' // ?kpd= ikut terbawa
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${events.coords.join(',')}`

  let canvas = $state()
  let menu = $state()
  let world = $state.raw(null)
  let failed = $state('') // 'jaringan' atau '3d'
  let ytWrap = $state()
  let playing = $state(false)
  // ?adat=jawa di tautan menentukan tema awal; tamu tetap bisa menggantinya.
  const asked = query.get('adat')
  const adatAwal = ADAT.some((a) => a.id === asked) ? asked : 'minang'
  let adat = $state(adatAwal)
  // Sapaan di undangan menentukan karakter awalnya: Ibu dan Mbak mendapat Uni atau Mbak.
  const ibu = /^(ibu|bu|ny|nyonya|mbak|uni|sdri|saudari)\b/i.test(guest)
  // Rupa pemain dan, bila diajak, partnernya. Yang pernah dibuat di HP ini dipakai lagi.
  let rupa = $state.raw(ingat() ?? [dasar(adatAwal, ibu ? 'wanita' : 'pria')])
  let rias = $state(false) // ruang rias dibuka dari menu, di tengah permainan
  let siapa = $state(0) // yang sedang didandani: 0 pemain, 1 partner
  let bagian = $state('tokoh')
  let tinggiKartu = $state(0)
  let lebarKartu = $state(0)
  let tinggiKepala = $state(0)
  let near = $state(null)
  let spot = $state(null) // tempat berkegiatan khusus: foto, musik, tari
  let open = $state(null) // id tempat yang sedang didekati kamera
  let part = $state(0) // bagian ke berapa dari tempat itu
  let rowHeight = $state(0)
  let keyboard = $state(0) // tinggi papan ketik HP yang menutupi kanvas
  let lifted = $state(0) // jarak formulir dari tepi bawah layar
  let full = $state(0) // tinggi kanvas yang dikunci selama mengetik
  let shift = $state(0) // geseran layar iPhone saat papan ketik muncul
  let main = $state() // tombol utama saat kamera mendekat
  let print = $state('') // foto bersama mempelai
  let flash = $state(false)
  let pads = $state(false)
  let visited = $state([])
  let melati = $state(0)
  let toast = $state('')
  let toastTimer
  let celebrated = false
  let music = $state('off') // off, playing, paused
  let status = $state('')
  let knob = $state({ x: 0, y: 0 })

  const title = $derived(open === 'foto' ? 'Foto bersama' : PLACES.find((p) => p.id === open)?.name)
  const parts = $derived(open ? SHOTS[open].length : 0)
  const next = $derived(PLACES.find((p) => !visited.includes(p.id)))

  $effect(() => {
    let alive = true
    opening
      .then(async ({ createWorld }) => {
        if (!alive) return
        const { gerbang } = window
        gerbang.tahap(5, 'Menata pelataran')
        await new Promise((r) => setTimeout(r, 60)) // beri layar kesempatan menggambar dulu
        try {
          const made = createWorld(canvas, {
            reduced,
            guest,
            awal: { adat, rupa }, // hanya adat ini yang dibangun; yang lain menyusul bila dipilih
            onNear: (p) => (near = p),
            onSpot: (id) => {
              spot = id
              if (id !== 'musik') pads = false
            },
            onPhoto: (i) => read('galeri', i),
            onBuka: (id) => read(id),
            onJauh: (tempat) => tell(`Mendekatlah ke ${tempat} untuk membukanya.`),
            onHold: holding,
            onHoldTeman: holdingTeman,
            onLaid: (id) => (laid = id),
            onReach: (now) => (reach = now),
            onCouple: salami,
            onAntre: (now) => (now === 'foto' ? potret() : (antre = now)),
            onMelati: collected,
            onTimang: timed,
            onJam: () => tell(`Akad nikah ${events.akad.day}, ${events.akad.date} ${events.akad.month}, ${events.akad.time}.`),
            sound: ting,
            suara: (...bunyi) => !senyap && ayam(...bunyi), // ikut diam saat tamu menjeda musiknya
          })
          gerbang.tahap(6, 'Menyalakan obor')
          wakeSound(false)
          await made.ready
          if (!alive) return made.dispose()
          made.setAdat(adat)
          made.setKamera(kamera)
          world = made
        } catch {
          failed = '3d'
          return gerbang.buka()
        }
        gerbang.tahap(7, 'Silakan masuk')
        setTimeout(() => {
          gerbang.buka()
          if (!langsung) return
          start()
          read('gerbang') // papan "Selamat datang" atas nama tamu
        }, 500)
        world.furnish().then(keep)
      })
      .catch(() => {
        failed = 'jaringan'
        window.gerbang.buka()
      })
    return () => {
      alive = false
      world?.dispose()
    }
  })

  // Semua yang sudah terunduh disimpan, supaya kunjungan berikutnya tidak bergantung pada jaringan.
  async function keep() {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
    try {
      await navigator.serviceWorker.register('/game/sw.js')
      const cache = await caches.open('game')
      const used = performance.getEntriesByType('resource').map((r) => r.name).filter((u) => u.startsWith(`${location.origin}/`) && !u.endsWith('/sw.js'))
      // Berkas dari versi lama dibuang.
      for (const old of await cache.keys()) if (old.url.includes('/assets/') && !used.includes(old.url)) await cache.delete(old)
      for (const url of ['/game/', ...used]) if (!(await cache.match(url))) await cache.add(url).catch(() => {})
    } catch {
      // Penyimpanan ditolak: undangan tetap jalan lewat jaringan.
    }
  }

  // Kamera mengikuti bagian yang sedang dibaca.
  $effect(() => {
    if (open) world.focus(open, part, rowHeight + 24 + keyboard)
  })

  function setAdat(id) {
    adat = id
    setTune(id)
    world?.setAdat(id)
    // Yang masih berbaju bawaan ikut berganti: Uda menjadi Mas, Uni menjadi Mbak. Baju pilihan sendiri dibiarkan.
    pakai(rupa.map((r) => (TOKOH.some((t) => mirip(r, t)) ? { ...r, ...TOKOH.find((t) => t.adat === id && t.rupa.jk === r.jk).rupa } : r)))
    if (!playing || rias) return
    menu.close()
    world.cheer()
    tell(`Tema adat ${ADAT.find((a) => a.id === id).name}.`)
  }

  // Kamera saat berjalan. Pilihan terakhir di HP ini dipakai lagi.
  let kamera = $state(kameraTersimpan())
  function kameraTersimpan() {
    try {
      const id = localStorage.getItem('kamera')
      return KAMERA.some((k) => k.id === id) ? id : KAMERA[0].id
    } catch {
      return KAMERA[0].id // penyimpanannya ditolak
    }
  }
  function setKamera(id) {
    kamera = id
    world.setKamera(id)
    const { kabar, sentuh } = KAMERA.find((k) => k.id === id)
    tell((coarse && sentuh) || kabar)
    try {
      localStorage.setItem('kamera', id)
    } catch {
      // Tanpa penyimpanan, pilihannya berlaku untuk kunjungan ini saja.
    }
  }
  const gantiKamera = () => setKamera(KAMERA[(KAMERA.findIndex((k) => k.id === kamera) + 1) % KAMERA.length].id)

  /* ---------- ruang rias ---------- */

  const BAGIAN = [['tokoh', 'Tokoh'], ['kepala', 'Kepala'], ['muka', 'Muka'], ['raut', 'Raut'], ['baju', 'Baju'], ['bawah', 'Bawahan'], ['hias', 'Hiasan'], ['badan', 'Badan']]
  const mendatar = new MediaQuery('(min-aspect-ratio: 11/10) and (min-width: 560px)') // kartunya di kanan, karakternya di kiri
  const diri = $derived(rupa[siapa])
  const kepala = $derived(KEPALA[diri.jk].find((k) => k.id === diri.kepala))
  const penuh = $derived(BAJU[diri.jk].find((b) => b.id === diri.baju && b.penuh)?.name)
  function ingat() {
    try {
      const list = JSON.parse(localStorage.getItem('rupa')).map(sah).filter(Boolean)
      return list.length ? list.slice(0, 2) : null
    } catch {
      return null // belum pernah disimpan, atau penyimpanannya ditolak
    }
  }
  function pakai(list) {
    rupa = list
    world?.dandani(list)
    try {
      localStorage.setItem('rupa', JSON.stringify(list))
    } catch {
      // Tanpa penyimpanan, pilihannya berlaku untuk kunjungan ini saja.
    }
  }
  const ubah = (baru) => pakai(rupa.map((r, i) => (i === siapa ? sah({ ...r, ...baru }) : r)))
  // Pilihan yang aktif digulir ke tengah barisnya.
  $effect(() => {
    if (bagian && diri.jk) document.querySelectorAll('.geser .on').forEach((el) => (el.parentElement.scrollLeft = el.offsetLeft - (el.parentElement.clientWidth - el.offsetWidth) / 2))
  })
  function ajak() {
    if (!rupa[1]) pakai([rupa[0], dasar(adat, rupa[0].jk === 'pria' ? 'wanita' : 'pria')])
    siapa = 1
  }
  function sendiri() {
    siapa = 0
    pakai([rupa[0]])
  }
  function dandan() {
    free()
    freeTeman()
    menu.close()
    siapa = 0
    bagian = 'tokoh'
    rias = true
  }
  function selesaiRias() {
    rias = false
    world.rias(null)
    release()
    canvas.focus()
  }
  $effect(() => {
    if (world && (rias || !playing)) world.rias({ siapa, bagian, atas: playing ? 28 : tinggiKepala + 16, ...(mendatar.current ? { bawah: 12, kanan: lebarKartu + 24 } : { bawah: tinggiKartu + 12 }) })
  })
  // Jaringan sangat lambat atau hemat data: musik menunggu tombolnya ditekan.
  const thrifty = navigator.connection?.saveData || /2g/.test(navigator.connection?.effectiveType)
  let senyap = thrifty // tamu sendiri yang menjeda; ditahan browser tidak termasuk
  // Browser baru mengizinkan bunyi saat jari diangkat, bukan saat menyentuh, dan bisa menahannya lagi setelah pindah aplikasi.
  // Karena itu dicoba di setiap ketukan, tidak hanya yang pertama.
  $effect(() => {
    if (!playing) return
    const bangun = () => (wakeSound(), susulMusik())
    const ketuk = ['pointerup', 'touchend', 'click', 'keydown']
    for (const k of ketuk) addEventListener(k, bangun, true)
    return () => ketuk.forEach((k) => removeEventListener(k, bangun, true))
  })
  function start() {
    wakeSound()
    if (!world) return
    playing = true
    world.rias(null)
    world.start()
    if (thrifty) music = 'paused'
    else startMusic()
    canvas.focus()
  }
  function startMusic() {
    let host = ytWrap.firstChild
    if (!host) ytWrap.append((host = document.createElement('div')))
    playMusic(host, (state) => (music = state))
    siapkanAyam()
  }
  $effect(() => {
    duck(pads)
  })
  $effect(() => {
    if (!playing) return
    const timer = setInterval(() => hear(world.fromMusic()), 150)
    return () => clearInterval(timer)
  })

  /* ---------- prasmanan ---------- */

  let dish = $state(0) // hidangan yang ditunjuk di meja
  let held = $state.raw(null) // { id, left } yang sedang dibawa
  let laid = $state(null) // makanan yang ditaruh di dekat kaki
  let bekal = $state.raw([])
  let reach = $state.raw({}) // yang bisa dilakukan sekarang, dari dunia: ayam, bola, payung, tamu di dekat, dan sedang menari
  const nama = (id) => hidangan(id).name
  const dishes = $derived(HIDANGAN[adat])

  $effect(() => {
    if (open === 'prasmanan') world.point(dish)
  })
  function holding(now) {
    if (held && !now && held.left === 1 && eating) tell(`${nama(held.id)} habis. Alhamdulillah.`)
    eating = false
    held = now
  }
  let eating = false
  // Tangan hanya muat satu: piring yang lama masuk bekal, yang lain dilepas.
  function free() {
    if (held) {
      bekal = [...bekal, held]
      world.hold(null)
    }
    world.lepas()
  }
  // Datang berdua: setelah satu orang mengambil, giliran pindah ke yang lain sebelum meninggalkan meja.
  let untuk = $state(0) // yang diambilkan: 0 pemain, 1 partner
  let sudah = $state.raw([]) // yang sudah mengambil pada kunjungan ini
  let heldTeman = null
  $effect(() => {
    if (open !== 'prasmanan') [untuk, sudah] = [0, []]
  })
  function holdingTeman(now) {
    if (heldTeman?.left === 1 && !now) tell(`Partner Anda menghabiskan ${nama(heldTeman.id)}.`)
    heldTeman = now
  }
  function freeTeman() {
    if (!heldTeman) return
    bekal = [...bekal, heldTeman]
    heldTeman = null
    world.holdTeman(null)
  }
  function take(i) {
    const { id, name } = dishes[i]
    dish = i
    if (untuk) {
      freeTeman()
      world.holdTeman(id)
    } else {
      free()
      world.hold(id)
    }
    sudah = [...sudah, untuk]
    if (rupa[1] && !sudah.includes(1 - untuk)) return (untuk = 1 - untuk)
    tell(sudah.length > 1 ? 'Hidangan untuk berdua sudah diambil.' : `${name} diambil.`)
    leave()
  }
  const HOLD = {
    makan() {
      eating = true
      world.eat()
    },
    taruh() {
      eating = false
      world.put()
    },
    simpan() {
      tell(`${nama(held.id)} disimpan di bekal.`)
      free()
    },
    buang() {
      eating = false
      world.toss()
    },
  }
  // Yang sedang dibawa, dan pilihannya: [tulisan, aksi]. Angka 1 sampai 4 di papan ketik mengikuti urutannya.
  const bawa = $derived.by(() => {
    if (held) return { nama: nama(held.id), aksi: [[hidangan(held.id).minum ? 'Minum' : 'Makan', HOLD.makan], ['Taruh', HOLD.taruh], ['Simpan', HOLD.simpan], ['Buang', HOLD.buang]] }
    if (reach.ayam && reach.ayam !== 'dekat') return { nama: 'Ayam', aksi: [[reach.ayam === 'angkat' ? 'Peluk' : 'Angkat', world.ayam.raise], ['Lempar', world.ayam.toss], ['Lepas', world.ayam.release]] }
    if (reach.bola === 'pegang') return { nama: reach.timang ? `Timang ${reach.timang}` : 'Bola rotan', aksi: [['Timang', world.bola.timang], ['Tendang', world.bola.kick], ['Oper', world.bola.pass], ['Taruh', world.bola.put]] }
    if (reach.payung === 'pegang') return { nama: 'Payung', aksi: [['Putar', world.payung.spin], [reach.kembang ? 'Kuncup' : 'Buka', world.payung.fold], ['Tancap', world.payung.plant]] }
    return null
  })
  let rekor = 0
  function timed(n) {
    tell(`Bola ditimang ${n} kali${n > rekor && rekor ? ', rekor baru' : ''}.${n < 3 ? ' Sentuh lagi saat bolanya turun.' : ''}`)
    rekor = Math.max(rekor, n)
  }
  function unpack() {
    const [item, ...rest] = bekal
    bekal = rest
    free()
    world.hold(item.id, item.left)
    tell(`${nama(item.id)} dikeluarkan dari bekal.`)
  }
  function pickUp() {
    free()
    world.pick()
  }

  /* ---------- pulang ---------- */

  let home = $state(false)
  let again = $state() // tombol masuk lagi
  let sang = false // musik berbunyi saat pamit
  const usai = Date.now() > Date.parse(events.endsAt)
  async function goHome() {
    if (menu.open) menu.close()
    home = true
    pads = false
    release()
    free()
    sang = music === 'playing'
    world.greet()
    await new Promise((r) => setTimeout(r, reduced ? 0 : 1300))
    window.gerbang.tutup()
    pauseMusic()
    again.focus()
    setTimeout(() => home && world.pause(true), 1800)
  }
  function comeBack() {
    home = false
    world.pause(false)
    world.start()
    window.gerbang.buka()
    if (sang) startMusic()
    canvas.focus()
  }

  /* ---------- buku ucapan ---------- */

  let wishes = $state.raw([])
  let page = $state(0) // ucapan yang sedang tampil di papan
  let book = $state('memuat') // memuat, siap, gagal
  let writing = $state(false)
  let sending = $state(false)
  let draft = $state('')
  let signed = $state(guest === 'Tamu Undangan' ? '' : guest)

  let arah = 0 // arah papan dibalik pada penulisan berikutnya
  const board = $derived.by(() => {
    if (!part) return naskah('penutup', 0, guest)
    if (writing && draft.trim()) return [['isi', draft.trim()], ['tebal', signed.trim() || 'Nama Anda']]
    if (wishes.length) return [['isi', wishes[page].isi], ['tebal', wishes[page].nama]]
    if (book === 'memuat') return [['isi', 'Memuat ucapan…']]
    if (book === 'gagal') return [['isi', 'Ucapan tamu lain belum bisa dimuat. Anda tetap bisa mencoba menulis.']]
    return [['judul', 'Buku Ucapan'], ['isi', 'Belum ada ucapan. Jadilah yang pertama mendoakan kedua mempelai.']]
  })
  $effect(() => {
    if (open === 'penutup') world.write(board, arah)
    arah = 0
  })

  async function ask(body) {
    const r = await fetch('/api/ucapan', { method: body ? 'POST' : 'GET', body: body && JSON.stringify(body), signal: AbortSignal.timeout(15000) })
    const answer = await r.json()
    if (!r.ok) throw Object.assign(new Error(), { note: answer.pesan })
    wishes = answer.daftar
    book = 'siap'
    return answer
  }
  function openBook(write = true) {
    arah = 1
    turnTo(1)
    writing = write
    page = 0
    ask().catch(() => (book = 'gagal'))
  }
  async function send(e) {
    e.preventDefault()
    sending = true
    status = ''
    try {
      const { id } = await ask({ nama: signed, isi: draft })
      page = Math.max(0, wishes.findIndex((u) => u.id === id))
      draft = ''
      writing = false
      status = 'Terima kasih, ucapan Anda sudah tersimpan.'
      world.thank()
      await tick()
      main?.focus()
    } catch (err) {
      status = err.note ?? 'Belum terkirim karena jaringan terputus. Tulisan Anda masih ada, coba kirim lagi.'
    }
    sending = false
  }
  function flip(d) {
    status = ''
    arah = d
    page = (page + d + wishes.length) % wishes.length
  }
  // Papan ketik HP: Android mengecilkan halaman, iPhone menggesernya. Kanvas dikunci pada ukuran semula
  // supaya latarnya diam, dan hanya formulir yang naik.
  $effect(() => {
    const view = window.visualViewport
    if (!writing || !view) return
    const wide = innerWidth
    full = canvas.clientHeight
    const fit = () => {
      if (innerWidth !== wide) full = 0 // HP diputar: ikuti ukuran baru
      shift = Math.max(0, Math.round(view.offsetTop))
      lifted = Math.max(0, Math.round(innerHeight - view.height - view.offsetTop))
      const hidden = Math.round((full || innerHeight) - view.height)
      keyboard = hidden > 80 ? hidden : 0 // selisih kecil hanya bilah alamat
    }
    view.addEventListener('resize', fit)
    view.addEventListener('scroll', fit)
    return () => {
      view.removeEventListener('resize', fit)
      view.removeEventListener('scroll', fit)
      keyboard = lifted = shift = 0
      setTimeout(() => writing || (full = 0), 700) // setelah papan ketik selesai menutup
    }
  })

  function tell(text) {
    toast = text
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => (toast = ''), 4500)
  }
  function collected(n) {
    melati = n
    if (n === MELATI) {
      tell('Semua melati terkumpul. Lihat ke langit!')
      world.fireworks()
    } else if (n === 1) tell(`Melati pertama! Cari ${MELATI - 1} lagi di pelataran.`)
  }

  function toggleMusic() {
    senyap = music === 'playing'
    if (senyap) pauseMusic()
    else startMusic()
  }
  // Tab disembunyikan: musik ikut diam, lalu berlanjut saat kembali.
  let resume = false
  function hidden() {
    if (document.hidden) {
      resume = music === 'playing'
      pauseMusic()
    } else if (resume) startMusic()
  }

  async function approach(id, at = 0) {
    open = id
    part = at
    status = ''
    pads = writing = false
    fingers.clear()
    ketukan.clear()
    world.grab(false)
    release()
    await tick()
    main?.focus()
  }
  function read(id, at) {
    world.visit(id)
    if (!visited.includes(id)) visited.push(id)
    approach(id, at)
  }
  function leave() {
    open = null
    writing = false
    world.focus(null)
    canvas.focus()
    if (!celebrated && visited.length === PLACES.length) {
      celebrated = true
      tell('Semua tempat sudah dikunjungi. Terima kasih!')
      world.fireworks()
    }
  }
  function turnTo(i) {
    part = i
    status = ''
  }
  const forward = () => (part < parts - 1 ? turnTo(part + 1) : leave())
  const back = () => part && turnTo(part - 1)

  // Sentuhan pada dunia: geser untuk berjalan, ketuk untuk menyapa. Pada papan yang didekati: geser ke samping untuk pindah, ketuk untuk lanjut
  // atau memperbesar, cubit atau putar roda untuk mendekat, tarik ke bawah atau ketuk di luar papan untuk kembali.
  const fingers = new Map()
  const ketukan = new Map() // jari yang baru menyentuh pelataran dan belum bergeser
  const menoleh = new Map() // jari yang sedang menggerakkan pandangan: pointerId ke letak terakhirnya
  let touch = null // sentuhan satu jari
  let handled = $state(false) // sudah pernah menyentuh papan: petunjuknya tidak perlu lagi
  const coarse = matchMedia('(pointer: coarse)').matches
  const stepOut = () => (open === 'galeri' && part ? turnTo(0) : leave())
  // Pindah ke samping. Mengembalikan false bila tidak ada apa-apa di sana.
  function swipe(d) {
    if (open === 'prasmanan') return false
    if (open === 'penutup') {
      if (!part) d > 0 && openBook(false)
      else if (wishes.length > 1) flip(d)
      else if (d < 0) turnTo(0)
      return
    }
    if (open === 'galeri' && !part) return
    const to = tetangga(open, part, d)
    if (to >= 0) turnTo(to)
    else if (open === 'galeri') turnTo(((part - 1 + d + parts - 1) % (parts - 1)) + 1)
  }
  function tapBoard(x, y) {
    if (open === 'galeri') {
      const hit = world.photoAt(x, y)
      return turnTo(hit === part ? 0 : hit)
    }
    if (open === 'prasmanan') {
      const i = world.dishAt(x, y)
      return i >= 0 && take(i)
    }
    const hit = world.partAt(x, y, part)
    if (hit < 0) return leave()
    if (open === 'penutup') return !part || wishes.length > 1 ? swipe(part && x < innerWidth * 0.35 ? -1 : 1) : (writing = true)
    if (hit !== part) return turnTo(hit)
    if (open === 'hadiah' && part) return copy(gift.accounts[part - 1])
    const to = part + (x < innerWidth * 0.35 ? -1 : 1)
    if (to >= 0 && to < parts) turnTo(to)
    else world.closer(0.55, x, y)
  }
  function press(e) {
    if (home || rias || !playing) return
    if (!open) {
      if (e.button) return
      // Ditunggu sampai diangkat atau digeser: mengetuk berarti menyapa, menggeser berarti berjalan.
      if (reach.timang) return world.tap(e.clientX, e.clientY)
      canvas.setPointerCapture(e.pointerId)
      return ketukan.set(e.pointerId, { x: e.clientX, y: e.clientY })
    }
    if (writing || e.button) return
    canvas.setPointerCapture(e.pointerId)
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    touch = fingers.size === 1 ? { x: e.clientX, y: e.clientY } : null
    world.grab(true)
  }
  function drag(e) {
    const { clientX: x, clientY: y } = e
    if (!open) {
      canvas.style.cursor = ''
      const from = ketukan.get(e.pointerId)
      const jempol = e.pointerType === 'touch'
      if (from && Math.hypot(x - from.x, y - from.y) > (jempol ? 8 : 12)) {
        ketukan.delete(e.pointerId)
        // Kamera yang ikut berputar: jempol kiri berjalan, jempol kanan menggerakkan pandangan. Tetikus di mata sendiri selalu menoleh.
        const kanan = tuas || from.x > innerWidth * 0.45
        if (!reach.menari && (jempol ? kanan && kamera !== 'tetap' && kamera !== 'jauh' : kamera === 'mata')) menoleh.set(e.pointerId, { x, y })
        else genggam(e, from.x, from.y)
      }
      const lalu = menoleh.get(e.pointerId)
      if (lalu) {
        // Di HP jempol hanya punya setengah layar: sekali usap selebar itu kira-kira setengah putaran.
        if (jempol) world.toleh(x - lalu.x, y - lalu.y, Math.PI / Math.max(320, Math.min(innerWidth, 640)))
        else world.toleh(x - lalu.x, y - lalu.y)
        Object.assign(lalu, { x, y })
        canvas.style.cursor = 'grabbing'
      }
      return
    }
    const was = fingers.get(e.pointerId)
    const food = open === 'prasmanan' ? world.dishAt(x, y) : -1
    if (food >= 0) dish = food
    if (!was) {
      const hit = open === 'galeri' ? world.photoAt(x, y) : open === 'prasmanan' ? food + 1 : world.partAt(x, y, part) + 1
      canvas.style.cursor = hit && !writing ? 'pointer' : ''
      return
    }
    const other = [...fingers].find(([id]) => id !== e.pointerId)?.[1]
    if (other) {
      const gap = (p) => Math.max(24, Math.hypot(p.x - other.x, p.y - other.y))
      world.closer(gap(was) / gap({ x, y }), (x + other.x) / 2, (y + other.y) / 2)
      world.pan((x - was.x) / 2, (y - was.y) / 2)
    } else {
      world.pan(x - was.x, y - was.y)
      canvas.style.cursor = 'grabbing'
    }
    Object.assign(was, { x, y })
  }
  function lift(e) {
    if (menoleh.delete(e.pointerId)) canvas.style.cursor = ''
    if (ketukan.delete(e.pointerId) && !open && e.type === 'pointerup') world?.tap(e.clientX, e.clientY)
    if (!fingers.delete(e.pointerId) || fingers.size) return
    const size = world.grab(false)
    const from = touch
    touch = null
    canvas.style.cursor = ''
    if (!open || e.type === 'pointercancel') return
    handled = true
    if (!from) return size > 1.12 && stepOut() // dicubit mengecil: kembali
    const dx = e.clientX - from.x
    const dy = e.clientY - from.y
    if (Math.hypot(dx, dy) < 10) size < 0.95 ? world.closer(1 / size, e.clientX, e.clientY) : tapBoard(e.clientX, e.clientY)
    else if (size < 0.95) return // sedang diperbesar: jari hanya menggeser pandangan
    else if (Math.abs(dx) > Math.abs(dy)) Math.abs(dx) > 45 && swipe(dx < 0 ? 1 : -1)
    else if (dy > 70) stepOut()
  }
  function wheel(e) {
    if (!open || writing) return
    handled = true
    world.closer(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * 0.004), e.clientX, e.clientY)
  }

  // Kegiatan di tempat khusus.
  const label = $derived(
    laid ? 'Ambil'
    : reach.menari ? 'Ganti gerak'
    : reach.ayam === 'dekat' ? 'Tangkap'
    : !bawa && reach.bola === 'dekat' ? 'Ambil bola'
    : !bawa && reach.payung === 'dekat' ? 'Ambil payung'
    : { foto: 'Salami mempelai', musik: 'Main musik', tari: 'Menari', pulang: 'Pulang' }[spot],
  )
  // Jalan pintas ke tempat yang belum dibuka, setelah tamu membuka tempat pertamanya. Berjalan sendiri tetap bisa.
  const lanjut = $derived(next && visited.length > 0 && !(near && !visited.includes(near.id)) && !bawa && !reach.menari)
  const ambil = (benda) => () => {
    free()
    world[benda].take()
  }
  let danced = false
  function menari() {
    const isi = bawa && !held ? `${bawa.nama} dilepas. ` : ''
    free()
    const name = world.dance()
    tell(danced ? isi + name : `${isi}${name}. Ketuk lagi untuk ganti gerak, berjalanlah untuk berhenti.`)
    danced = true
  }
  const DEEDS = {
    Ambil: pickUp,
    Tangkap: ambil('ayam'),
    'Ambil bola': ambil('bola'),
    'Ambil payung': ambil('payung'),
    Menari: menari,
    'Ganti gerak': menari,
    'Main musik': () => (pads = true),
    Pulang: goHome,
    'Salami mempelai': salami,
  }
  const deed = () => DEEDS[label]()
  // Menyalami mempelai pria, mempelai wanita, lalu berfoto bertiga.
  let antre = $state('') // yang sedang disalami: pria atau wanita
  function salami() {
    release()
    free()
    antre = 'pria'
    world.salami()
  }
  function potret() {
    antre = ''
    jepret(pose)
    approach('foto')
  }
  // Pose foto yang sedang dipakai. Memilih pose lain langsung memotret ulang.
  let pose = $state('salam')
  function jepret(id) {
    pose = POSE.some((p) => p.id === id && (!p.berdua || rupa[1])) ? id : 'salam'
    print = world.photograph(`${guest} bersama kedua mempelai`, pose)
    flash = true
    ting(7)
    setTimeout(() => (flash = false), 60)
  }

  function goTo(id) {
    menu.close()
    world.pause(false)
    world.jump(id)
    canvas.focus()
  }
  function openMenu() {
    release()
    world.pause(true)
    menu.showModal()
  }

  async function copy(acc) {
    try {
      await navigator.clipboard.writeText(acc.number)
      status = 'Nomor tersalin'
    } catch {
      status = `Salin manual: ${acc.number}`
    }
  }

  const KEYS = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' }
  function keydown(e) {
    if (!playing || home || menu?.open) return
    if (rias) return e.code === 'Escape' && selesaiRias()
    if (antre) return e.code === 'Escape' && world.salami(false)
    if (open) {
      if (e.code === 'Escape') writing ? (writing = false) : leave()
      else if (writing || open === 'penutup') return
      else if (open === 'prasmanan') {
        if (e.code === 'ArrowRight') dish = (dish + 1) % dishes.length
        else if (e.code === 'ArrowLeft') dish = (dish + dishes.length - 1) % dishes.length
      }
      else if (e.code === 'ArrowRight') forward()
      else if (e.code === 'ArrowLeft') back()
      return
    }
    if (KEYS[e.code]) {
      e.preventDefault()
      world.keys.add(KEYS[e.code])
    } else if (e.repeat) return
    else if (e.code === 'KeyE' && near) read(near.id)
    else if (e.code === 'KeyQ') world.greet()
    else if (e.code === 'KeyC') gantiKamera()
    else if (e.code === 'KeyF' && label) deed()
    else if (e.code === 'Escape') pads = false
    else if (pads && /^Digit[1-5]$/.test(e.code)) world.strike(+e.code.at(-1) - 1)
    else if (bawa && /^Digit[1-4]$/.test(e.code)) bawa.aksi[+e.code.at(-1) - 1]?.[1]()
    else if (e.code === 'Space' && e.target.tagName !== 'BUTTON') {
      e.preventDefault()
      world.leap()
    }
  }
  const keyup = (e) => world?.keys.delete(KEYS[e.code])

  // Tuas arah. Bisa dipegang di tempatnya, atau muncul di bawah jari yang menggeser pelataran. Bila jari keluar dari
  // lingkarannya, tuasnya ikut, jadi berbalik arah cukup dengan geseran pendek.
  const TUAS = 62 // jari-jari
  let tuas = $state.raw(null) // { id, x, y } jari yang memegang dan titik tengahnya
  function genggam(e, x, y) {
    if (tuas) return
    tuas = { id: e.pointerId, x, y }
    geser(e)
  }
  function stick(e) {
    const r = e.currentTarget.getBoundingClientRect()
    genggam(e, r.left + r.width / 2, r.top + r.height / 2)
  }
  function geser(e) {
    if (e.pointerId !== tuas?.id) return
    const dx = e.clientX - tuas.x
    const dy = e.clientY - tuas.y
    const k = Math.min(1, TUAS / Math.hypot(dx, dy) || 1)
    knob = { x: (dx * k) / TUAS, y: (dy * k) / TUAS }
    if (k < 1) tuas = { id: tuas.id, x: e.clientX - dx * k, y: e.clientY - dy * k }
    Object.assign(world.input, dorong(dx, dy, TUAS))
  }
  function release() {
    tuas = null
    knob = { x: 0, y: 0 }
    Object.assign(world.input, knob)
  }

  // Browser HP tidak mengirim click selama ada jari lain di layar, misalnya jempol di tuas. Tombolnya ditekan dari sini.
  const jari = new Map() // pointerId ke { tombol, ramai }
  let ditekan = 0
  const tombolDi = (el) => el?.closest?.('button, a')
  function turun(e) {
    if (e.pointerType !== 'touch') return
    jari.set(e.pointerId, { tombol: tombolDi(e.target) })
    if (jari.size > 1) for (const j of jari.values()) j.ramai = true
    // Jempol kanan beristirahat di atas tombol: mengusap dari sana tetap menggerakkan kamera, mengetuknya tetap menekan tombol.
    if (!open && !rias && e.target.closest?.('.acts, .prompt')) ketukan.set(e.pointerId, { x: e.clientX, y: e.clientY })
  }
  function usap(e) {
    geser(e)
    if (e.target === canvas || !(ketukan.has(e.pointerId) || menoleh.has(e.pointerId))) return
    drag(e)
    const j = jari.get(e.pointerId)
    if (j && !ketukan.has(e.pointerId)) j.usapan = true
  }
  function naik(e) {
    if (e.pointerId === tuas?.id) release()
    const j = jari.get(e.pointerId)
    jari.delete(e.pointerId)
    if (e.target !== canvas) {
      ketukan.delete(e.pointerId)
      menoleh.delete(e.pointerId)
    }
    if (j?.usapan) return void (ditekan = performance.now())
    if (e.type !== 'pointerup' || !j?.ramai || !j.tombol || tombolDi(document.elementFromPoint(e.clientX, e.clientY)) !== j.tombol) return
    ditekan = performance.now()
    j.tombol.click()
  }
  // Bila browser tetap mengirim click-nya sendiri, jangan sampai terhitung dua kali.
  function sekali(e) {
    if (!e.isTrusted || performance.now() - ditekan > 350) return
    e.preventDefault()
    e.stopPropagation()
  }
</script>

<svelte:window onkeydown={keydown} onkeyup={keyup} onblur={() => world?.keys.clear()} onpointerdowncapture={turun} onpointermove={usap} onpointerup={naik} onpointercancel={naik} onclickcapture={sekali} />
<svelte:document onvisibilitychange={hidden} />

<canvas
  bind:this={canvas}
  style:height={full ? `${full}px` : null}
  style:translate={shift ? `0 ${shift}px` : null}
  tabindex="0"
  aria-label="Pelataran pernikahan. Gunakan tombol panah atau WASD untuk berjalan, tombol E untuk membuka tempat terdekat, spasi untuk melompat, Q untuk memberi salam atau bersalaman dengan tamu terdekat, F untuk menyalami mempelai lalu berfoto, bermain musik, menari, menangkap ayam, atau mengambil bola, payung, dan makanan yang ditaruh, C untuk mengganti kamera, dan angka 1 sampai 4 untuk pilihan benda yang sedang dibawa."
  onpointerdown={press}
  onpointermove={drag}
  onpointerup={lift}
  onpointercancel={lift}
  onwheel={wheel}
></canvas>

{#snippet adatPicker()}
  <div class="adat" role="group" aria-label="Tema adat">
    <span>Tema adat</span>
    {#each ADAT as a}
      <button type="button" class:on={adat === a.id} aria-pressed={adat === a.id} onclick={() => setAdat(a.id)}>{a.name}</button>
    {/each}
  </div>
{/snippet}

<!-- Sebaris pilihan: namanya di kiri, isinya bisa digeser. Roda tetikus ikut menggesernya. -->
{#snippet baris(judul, isi)}
  <div class="baris" role="group" aria-label={judul}>
    <span>{judul}</span>
    <div class="geser" onwheel={(e) => (e.currentTarget.scrollLeft += e.deltaY)}>{@render isi()}</div>
  </div>
{/snippet}
{#snippet warna(judul, daftar, kunci)}
  {#snippet isi()}
    {#each daftar as [hex, name]}
      <button class="warna" type="button" class:on={diri[kunci] === hex} aria-pressed={diri[kunci] === hex} aria-label={name} title={name} style:--w={hex} onclick={() => ubah({ [kunci]: hex })}></button>
    {/each}
  {/snippet}
  {@render baris(judul, isi)}
{/snippet}
{#snippet pilih(judul, daftar, kunci)}
  {#snippet isi()}
    {#each daftar as o}
      <button type="button" class:on={diri[kunci] === o.id} aria-pressed={diri[kunci] === o.id} onclick={() => ubah({ [kunci]: o.id })}>{o.name}</button>
    {/each}
  {/snippet}
  {@render baris(judul, isi)}
{/snippet}
{#snippet pilihTokoh()}
  {#each TOKOH as t}
    <button type="button" class:on={mirip(diri, t)} aria-pressed={mirip(diri, t)} onclick={() => ubah(t.rupa)}>{t.name}</button>
  {/each}
{/snippet}
{#snippet pilihAdat()}
  {#each ADAT as a}
    <button type="button" class:on={adat === a.id} aria-pressed={adat === a.id} onclick={() => setAdat(a.id)}>{a.name}</button>
  {/each}
{/snippet}
{#snippet kejutan()}
  <button type="button" onclick={() => ubah(acak(diri.jk))}>Acak semuanya</button>
  <button type="button" onclick={() => ubah(dasar(adat, diri.jk))}>Kembali ke awal</button>
{/snippet}
{#snippet pilihHiasan()}
  {#each HIAS.filter((h) => h.bisa(diri)) as h}
    {@const on = diri.hias.includes(h.id)}
    <button type="button" class:on aria-pressed={on} onclick={() => ubah({ hias: on ? diri.hias.filter((id) => id !== h.id) : [...diri.hias, h.id] })}>{h.name}</button>
  {/each}
{/snippet}
{#snippet ruangRias()}
  <div class="siapa" role="group" aria-label="Siapa yang didandani">
    <button type="button" class:on={siapa === 0} aria-pressed={siapa === 0} onclick={() => (siapa = 0)}>Saya</button>
    <button type="button" class:on={siapa === 1} aria-pressed={siapa === 1} onclick={ajak}>{rupa[1] ? 'Partner' : 'Ajak partner'}</button>
    {#if rupa[1]}<button class="lepas" type="button" onclick={sendiri}>Sendiri saja</button>{/if}
  </div>
  <div class="bagian geser" role="group" aria-label="Bagian yang diubah">
    {#each BAGIAN as [id, name]}
      <button type="button" class:on={bagian === id} aria-pressed={bagian === id} onclick={() => (bagian = id)}>{name}</button>
    {/each}
  </div>
  <div class="isian">
    {#if bagian === 'tokoh'}
      {@render baris('Tokoh', pilihTokoh)}
      {@render baris('Rupa', kejutan)}
      {@render baris('Tema adat', pilihAdat)}
    {:else if bagian === 'kepala'}
      {@render pilih('Gaya', KEPALA[diri.jk], 'kepala')}
      {#if kepala.rambut}{@render warna('Rambut', RAMBUT, 'rambut')}{/if}
      {#if kepala.kain}{@render warna(kepala.kain, WARNA, 'kain')}{/if}
    {:else if bagian === 'muka'}
      {@render pilih('Bentuk', MUKA, 'muka')}
      {@render warna('Kulit', KULIT, 'kulit')}
      {#if diri.jk === 'pria'}{@render pilih('Kumis', KUMIS, 'kumis')}{:else}{@render warna('Bibir', BIBIR, 'bibir')}{/if}
    {:else if bagian === 'raut'}
      {@render pilih('Mata', MATA, 'mata')}
      {@render pilih('Alis', ALIS, 'alis')}
      {@render pilih('Mulut', MULUT, 'mulut')}
    {:else if bagian === 'baju'}
      {@render pilih('Model', BAJU[diri.jk], 'baju')}
      {@render pilih('Corak', CORAK, 'corak')}
      {@render warna('Warna', WARNA, 'warna')}
    {:else if bagian === 'bawah'}
      {#if penuh}
        <p>{penuh} menutupi sampai kaki, jadi bawahannya mengikuti. Pilih baju lain untuk mengatur bawahan.</p>
      {:else}
        {@render pilih('Model', BAWAH[diri.jk], 'bawah')}
        {#if BAWAH[diri.jk].find((o) => o.id === diri.bawah).kain}{@render pilih('Corak', CORAK, 'corakBawah')}{/if}
        {@render warna('Warna', WARNA, 'warnaBawah')}
      {/if}
    {:else if bagian === 'hias'}
      {@render pilih('Kacamata', KACAMATA, 'kacamata')}
      {@render baris('Hiasan', pilihHiasan)}
      {@render warna('Sepatu', WARNA, 'sepatu')}
    {:else}
      {@render pilih('Bentuk', BADAN, 'badan')}
      {@render pilih('Tinggi', TINGGI, 'tinggi')}
      {@render pilih('Jalan', JALAN, 'jalan')}
    {/if}
  </div>
{/snippet}

{#if failed}
  <main class="card fail">
    {#if failed === 'jaringan'}
      <p>Jaringan terputus saat menyiapkan pelataran.</p>
      <button class="go" type="button" onclick={() => location.reload()}>Coba lagi</button>
    {:else}
      <p>Perangkat ini tidak bisa menampilkan dunia 3D.</p>
    {/if}
    <a class="go" href={classic}>Buka undangan digital</a>
  </main>
{:else if !playing}
  <header class="intro" bind:offsetHeight={tinggiKepala}>
    <h1 class="script">{couple.bride} &amp; {couple.groom}</h1>
    <p>Kepada Yth. <b>{guest}</b></p>
  </header>
  <div class="card select" bind:offsetHeight={tinggiKartu} bind:offsetWidth={lebarKartu}>
    {@render ruangRias()}
    <div class="masuk">
      <a href={classic}>Undangan digital</a>
      <button class="go" type="button" onclick={start}>Mulai jalan-jalan</button>
    </div>
  </div>
{:else if rias}
  <div class="card select" bind:offsetHeight={tinggiKartu} bind:offsetWidth={lebarKartu}>
    {@render ruangRias()}
    <button class="go" type="button" onclick={selesaiRias}>Selesai berdandan</button>
  </div>
{:else if home}
  <section class="pamit" aria-label="Sampai jumpa">
    <h2 class="script">Terima kasih</h2>
    {#if usai}
      <p>Terima kasih sudah menjadi bagian dari hari bahagia kami, <b>{guest}</b>.</p>
    {:else}
      <p><b>{guest}</b>, kami tunggu di hari bahagia kami, {events.akad.date} dan {events.resepsi.date} {events.akad.month}.</p>
    {/if}
    {#if bekal.length}<p>Bekal dibawa pulang: {bekal.map((b) => nama(b.id)).join(', ')}.</p>{/if}
    <button class="go" type="button" bind:this={again} onclick={comeBack}>Masuk lagi</button>
    <a class="go gold" href={classic}>Buka undangan digital</a>
  </section>
{:else if antre}
  <div class="steer" role="group" aria-label="Menyalami mempelai">
    <p class="hint note" role="status">{antre === 'partner' ? 'Partner Anda bersalaman' : 'Bersalaman'} dengan {antre === 'pria' ? `mempelai pria, ${couple.groom}` : `mempelai wanita, ${couple.bride}`}</p>
    <button class="go" type="button" onclick={() => world.salami(false)}>Langsung berfoto</button>
  </div>
{:else if !open}
  <div class="hud">
    <button class="chip" type="button" onclick={openMenu} aria-label="Daftar tempat, {visited.length} dari {PLACES.length} sudah dibuka">
      <span class="row">
        <span class="goal">{next ? next.name : 'Semua dikunjungi'}</span>
        <b>{visited.length}/{PLACES.length}</b>
      </span>
      <span class="stamps" aria-hidden="true">
        {#each PLACES as p}<i class:on={visited.includes(p.id)}></i>{/each}
      </span>
    </button>
    <p class="melati">Melati <b>{melati}/{MELATI}</b></p>
    {#if bekal.length}<button class="melati" type="button" onclick={unpack} aria-label="Keluarkan {nama(bekal[0].id)} dari bekal">Bekal <b>{bekal.length}</b></button>{/if}
  </div>
  <button class="menu" type="button" onclick={openMenu}>Menu</button>
  <button class="menu kamera" type="button" onclick={gantiKamera} title="Ganti kamera" aria-label="Ganti kamera, sekarang {KAMERA.find((k) => k.id === kamera).name}">
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true">
      <path d="M3 8h4l1.6-2.6h6.8L17 8h4v11H3z" />
      <circle cx="12" cy="13" r="3.4" />
    </svg>
  </button>
  {#if pads}
    <div class="pads" role="group" aria-label={adat === 'jawa' ? 'Bonang' : 'Talempong'}>
      {#each [1, 2, 3, 4, 5] as n, i}
        <button type="button" onpointerdown={() => world.strike(i)} onkeydown={(e) => e.key === 'Enter' && world.strike(i)}>{n}</button>
      {/each}
      <button class="go" type="button" onclick={() => (pads = false)}>Selesai bermain</button>
    </div>
  {:else}
  <div class="acts" class:full={bawa} class:naik={lanjut && near}>
    {#if label}<button class="deed" type="button" onclick={deed}>{label}</button>{/if}
    {#if bawa}
      <p>{bawa.nama}</p>
      {#each bawa.aksi as [tulisan, aksi]}<button type="button" onclick={() => aksi()}>{tulisan}</button>{/each}
    {:else}
      <button type="button" onclick={() => world.greet()}>{reach.kawan ? 'Salaman' : 'Salam'}</button>
      <button type="button" onclick={() => world.leap()}>Lompat</button>
    {/if}
  </div>
  {/if}

  {#if !pads}
  <div
    class="stick"
    role="presentation"
    class:aktif={tuas}
    style:left={tuas && `${tuas.x - TUAS}px`}
    style:top={tuas && `${tuas.y - TUAS}px`}
    onpointerdown={stick}
  >
    <i style:translate="{knob.x * 38}px {knob.y * 38}px"></i>
  </div>

  <div class="prompt" aria-live="polite">
    {#if lanjut}<button class="go lanjut" class:dua={near} type="button" onclick={() => goTo(next.id)}>Ke {next.name}</button>{/if}
    {#if near}
      <button class="go" type="button" onclick={() => read(near.id)}>Buka {near.name}</button>
    {:else if visited.length === 0}
      <p class="hint">{kamera === 'mata' ? (coarse ? 'Sisi kiri untuk berjalan, sisi kanan untuk menoleh.' : 'Panah untuk berjalan, seret layar untuk menoleh.') : coarse ? 'Geser layar untuk berjalan.' : 'Tekan panah atau seret layar.'}</p>
    {/if}
  </div>
  {/if}
{/if}
{#if playing}
  {#if (music === 'playing' || music === 'paused') && !(rias && mendatar.current)}<MusicButton state={music} ontoggle={toggleMusic} />{/if}
  <p class="toast" class:show={toast && !open && !rias && !antre} role="status">{toast}</p>
{/if}
<div class="yt" bind:this={ytWrap} aria-hidden="true"></div>
<div class="flash" class:on={flash} aria-hidden="true"></div>

<!-- Ketukan di luar kertasnya (pada dialog itu sendiri) ikut menutup menu. -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<dialog bind:this={menu} class="sheet" aria-label="Menu" onclose={() => world.pause(false)} onclick={(e) => e.target === menu && menu.close()}>
  <header>
    <h2 class="display">Menu</h2>
    <button class="round" type="button" onclick={() => menu.close()} aria-label="Tutup menu">×</button>
  </header>
  <div class="isi">
  <p class="jumlah" id="tempat"><b>Pergi ke</b> {visited.length} dari {PLACES.length} sudah dibuka</p>
  <ul class="places" aria-labelledby="tempat">
    {#each PLACES as p}
      <li>
        <button type="button" class:on={visited.includes(p.id)} onclick={() => goTo(p.id)}>
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="m7.5 12.5 3 3 6-6.5" /></svg>
          {p.name}
          {#if visited.includes(p.id)}<span class="sr">, sudah dibuka</span>{/if}
        </button>
      </li>
    {/each}
  </ul>
  {@render adatPicker()}
  <div class="adat empat" role="group" aria-label="Kamera">
    <span>Kamera</span>
    {#each KAMERA as k}
      <button type="button" class:on={kamera === k.id} aria-pressed={kamera === k.id} onclick={() => (menu.close(), setKamera(k.id))}>{k.name}</button>
    {/each}
  </div>
  <button class="ganti" type="button" onclick={dandan}>Ubah karakter dan partner</button>
  <p class="credit">Musik: <a href="https://www.youtube.com/watch?v={LAGU[adat].id}" target="_blank" rel="noopener noreferrer">{LAGU[adat].judul}</a>, {LAGU[adat].oleh}</p>
  </div>
  <footer>
    <a class="go gold" href={classic}>Undangan digital</a>
    <button class="go" type="button" onclick={goHome}>Pulang</button>
  </footer>
</dialog>

<!-- Naskahnya tertulis di papan 3D. Di sini hanya tombol, dan salinan teks untuk pembaca layar. -->
{#if open}
  <div class="sr" aria-live="polite">
    {title}.
    {#each open === 'penutup' ? (writing ? [] : board) : naskah(open, part, guest) as [gaya, text]}<p lang={gaya === 'arab' ? 'ar' : 'id'}>{text}</p>{/each}
    {status}
  </div>
  <div class="steer" role="group" aria-label={title} bind:clientHeight={rowHeight} style:margin-bottom="{lifted}px" class:ringkas={keyboard > 0}>
    {#if !handled && !writing && open !== 'galeri' && open !== 'prasmanan'}
      <p class="hint note" aria-hidden="true">{parts > 1 ? 'Geser atau ketuk papan untuk lanjut, ' : 'Ketuk papan atau '}{coarse ? 'cubit' : 'putar roda tetikus'} untuk memperbesar.</p>
    {/if}
    {#if open === 'lokasi'}
      <a class="go gold" href={directions} target="_blank" rel="noopener noreferrer">Petunjuk arah</a>
    {:else if open === 'hadiah' && part}
      <button class="go gold" type="button" onclick={() => copy(gift.accounts[part - 1])}>{status || 'Salin nomor'}</button>
    {:else if open === 'foto' && print}
      <div class="pose" role="group" aria-label="Pose foto">
        {#each POSE.filter((p) => !p.berdua || rupa[1]) as p}
          <button type="button" class:on={pose === p.id} aria-pressed={pose === p.id} onclick={() => jepret(p.id)}>{p.name}</button>
        {/each}
      </div>
      <a class="go gold" href={print} download="foto-nia-riski-{pose}.jpg">Simpan foto</a>
    {/if}
    {#if open === 'penutup'}
      {#if writing}
        <form onsubmit={send}>
          <label>Nama <input bind:value={signed} required maxlength="60" autocomplete="name" /></label>
          <label>Ucapan dan doa <textarea bind:value={draft} required maxlength="240" rows="3" enterkeyhint="send"></textarea></label>
          {#if status}<p class="note" role="alert">{status}</p>{/if}
          <button class="go" type="submit" disabled={sending}>{sending ? 'Mengirim…' : 'Kirim ucapan'}</button>
          <button class="round" type="button" onclick={() => (writing = false)} aria-label="Batal menulis">×</button>
        </form>
      {:else}
        {#if status}<p class="hint note" aria-hidden="true">{status}</p>{/if}
        {#if !part}
          <button class="go gold" type="button" onclick={() => openBook()}>Beri ucapan</button>
        {:else}
          {#if wishes.length > 1}
            <button class="round" type="button" onclick={() => flip(-1)} aria-label="Ucapan sebelumnya">‹</button>
            <span class="count">{page + 1}/{wishes.length}</span>
            <button class="round" type="button" onclick={() => flip(1)} aria-label="Ucapan berikutnya">›</button>
          {/if}
          <button class="go gold" type="button" onclick={() => (writing = true)}>Tulis ucapan</button>
        {/if}
        <button class="go" type="button" bind:this={main} onclick={leave}>Lanjut berjalan</button>
      {/if}
    {:else}
      {#if open === 'galeri'}
        {#if part}
          <button class="round" type="button" onclick={back} aria-label="Foto sebelumnya">‹</button>
          <button class="go gold" type="button" onclick={() => turnTo(0)}>Lihat semua</button>
          <button class="round" type="button" onclick={() => turnTo((part % (parts - 1)) + 1)} aria-label="Foto berikutnya">›</button>
        {:else}
          <p class="hint">Ketuk foto, atau geser dindingnya.</p>
        {/if}
      {:else if open === 'prasmanan'}
        {#if rupa[1]}
          <div class="siapa untuk" role="group" aria-label="Hidangan ini untuk siapa">
            {#each ['Untuk saya', 'Untuk partner'] as tulisan, i}
              <button type="button" class:on={untuk === i} aria-pressed={untuk === i} onclick={() => (untuk = i)}>{tulisan}</button>
            {/each}
          </div>
        {/if}
        <button class="round" type="button" onclick={() => (dish = (dish + dishes.length - 1) % dishes.length)} aria-label="Hidangan sebelumnya">‹</button>
        <button class="go gold" type="button" onclick={() => take(dish)}>Ambil {dishes[dish].name}</button>
        <button class="round" type="button" onclick={() => (dish = (dish + 1) % dishes.length)} aria-label="Hidangan berikutnya">›</button>
      {:else if parts > 1}
        <button class="round" type="button" onclick={back} disabled={!part} aria-label="Sebelumnya">‹</button>
      {/if}
      <button class="go" type="button" bind:this={main} onclick={open === 'galeri' ? leave : forward}>{open !== 'galeri' && part < parts - 1 ? `Berikutnya ${part + 1}/${parts}` : 'Lanjut berjalan'}</button>
      {#if open !== 'galeri' && part < parts - 1}
        <button class="round" type="button" onclick={leave} aria-label="Selesai dan kembali berjalan">×</button>
      {/if}
    {/if}
  </div>
{/if}

<style>
  /* Kertas undangan yang terang di atas dunia yang terang: gading, marun, emas, garis tepi cokelat. */
  :global(html, body) {
    overflow: hidden;
    overscroll-behavior: none;
  }
  canvas {
    position: fixed;
    inset: 0;
    width: 100%;
    height: 100dvh;
    touch-action: none;
  }
  canvas:focus-visible {
    outline: 3px solid #5a1216;
    outline-offset: -5px;
  }
  button,
  a {
    -webkit-tap-highlight-color: transparent;
  }
  button:focus-visible,
  a:focus-visible {
    outline: 3px solid #5a1216;
    outline-offset: 3px;
  }

  .intro {
    position: fixed;
    inset: max(1rem, env(safe-area-inset-top)) 1rem auto;
    text-align: center;
    color: #5a1216;
    pointer-events: none;
    width: fit-content;
    margin: 0 auto;
    padding: 0.2rem 1.4rem 0.6rem;
    border: 3px solid #8a4a2b;
    border-radius: 22px;
    background: #fff3d9;
  }
  .intro h1 {
    font-size: clamp(2.6rem, 11vw, 3.8rem);
  }

  @media (max-height: 740px) {
    .intro {
      padding-bottom: 0.35rem;
    }
    .intro h1 {
      font-size: 2.1rem;
    }
  }
  @media (max-height: 600px) {
    .intro h1 {
      display: none;
    }
  }

  .card,
  .sheet {
    background: #fff3d9;
    color: #43120f;
    border: 3px solid #8a4a2b;
  }
  .card {
    position: fixed;
    inset: auto 0.75rem max(0.75rem, env(safe-area-inset-bottom));
    margin: 0 auto;
    max-width: 24rem;
    display: grid;
    justify-items: center;
    gap: 0.55rem;
    padding: 0.9rem 1rem;
    border-radius: 22px;
    box-shadow: 0 6px 0 rgb(90 40 20 / 0.35);
    text-align: center;
  }
  .fail {
    top: 0.75rem;
    align-content: center;
  }
  .adat {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.92rem;
  }
  .adat span {
    margin-right: 0.3rem;
  }
  .adat button {
    min-height: 44px;
    padding: 0 1.1rem;
    border: 2px solid #8a4a2b;
    border-radius: 12px;
    background: none;
    color: #43120f;
    font: 600 0.98rem var(--body);
    cursor: pointer;
  }
  .adat button.on {
    background: #8a4a2b;
    color: #fff3d9;
  }
  .round {
    width: 48px;
    height: 48px;
    border: 2px solid #8a4a2b;
    border-radius: 50%;
    background: #f2bb45;
    color: #43120f;
    font: 600 1.7rem/1 var(--body);
    cursor: pointer;
  }
  /* Ruang rias: siapa, bagian mana, lalu pilihannya. Tinggi isinya tetap, supaya karakternya tidak naik turun. */
  .select {
    gap: 0.5rem;
    padding: 0.7rem 0.7rem 0.8rem;
  }
  .masuk {
    display: flex;
    align-items: center;
    gap: 1rem;
  }
  .masuk .go {
    padding-inline: 1.3rem;
  }
  .masuk > * {
    white-space: nowrap;
  }
  @media (max-width: 379px) {
    .masuk {
      gap: 0.6rem;
    }
    .masuk .go {
      padding-inline: 0.8rem;
      font-size: 0.95rem;
    }
  }
  .siapa {
    display: flex;
    justify-content: center;
    gap: 0.35rem;
  }
  .untuk {
    flex-basis: 100%;
  }
  .siapa button,
  .geser button,
  .pose button {
    min-height: 44px;
    padding: 0 0.75rem;
    border: 2px solid #8a4a2b;
    border-radius: 12px;
    background: #fff3d9;
    color: #43120f;
    font: 600 0.92rem var(--body);
    white-space: nowrap;
    cursor: pointer;
  }
  .siapa button.on,
  .geser button.on,
  .pose button.on {
    background: #8a4a2b;
    color: #fff3d9;
  }
  .siapa .lepas {
    border-color: transparent;
    padding: 0 0.4rem;
    color: #8c1f1f;
    text-decoration: underline;
  }
  /* Yang tidak muat bisa digeser. Tepinya memudar sebagai tanda masih ada lanjutannya. */
  .geser {
    position: relative;
    display: flex;
    gap: 0.35rem;
    min-width: 0;
    padding: 0 1.4rem 0 0.4rem;
    overflow-x: auto;
    overscroll-behavior: contain;
    scrollbar-width: none;
    mask-image: linear-gradient(to right, transparent, #000 0.4rem calc(100% - 1.4rem), transparent);
  }
  .geser button {
    flex: none;
  }
  .geser button:focus-visible {
    outline-offset: -4px;
  }
  .baris {
    display: grid;
    grid-template-columns: 4.4rem minmax(0, 1fr);
    align-items: center;
    width: 100%;
  }
  .baris span {
    font-size: 0.86rem;
    font-weight: 600;
    text-align: left;
  }
  .bagian {
    width: 100%;
    gap: 0;
    border-bottom: 2px solid #e3c89a;
  }
  .bagian.bagian button {
    padding: 0 0.6rem;
    border: 0;
    border-bottom: 4px solid transparent;
    border-radius: 0;
    background: none;
    color: #6b3226;
  }
  .bagian.bagian button.on {
    border-color: #b3262b;
    color: #b3262b;
  }
  .isian {
    display: grid;
    align-content: start;
    gap: 0.35rem;
    width: 100%;
    height: calc(132px + 0.7rem); /* tiga baris, supaya karakternya tidak naik turun */
  }
  .isian p {
    align-self: center;
    margin: 0;
    padding: 0 0.5rem;
    font-size: 0.95rem;
  }
  .geser .warna.warna {
    width: 36px;
    padding: 0;
    border: 0;
    background: radial-gradient(circle, var(--w) 11px, #8a4a2b 11.5px 13px, transparent 13.5px);
  }
  .geser .warna.warna.on {
    background: radial-gradient(circle, var(--w) 8px, #fff3d9 8.5px 11px, #b3262b 11.5px 14px, transparent 14.5px);
  }
  /* Layar mendatar: kartu di kanan, karakternya di kiri. */
  @media (min-aspect-ratio: 11/10) and (min-width: 560px) {
    .select {
      left: auto;
      width: min(25rem, 54vw);
      max-height: calc(100dvh - 1.5rem);
      overflow-y: auto;
    }
    .intro {
      right: calc(min(25rem, 54vw) + 1.75rem);
    }
  }
  @media (min-aspect-ratio: 11/10) and (min-width: 900px) and (min-height: 620px) {
    .select {
      top: 0.75rem;
      align-content: center;
    }
    .isian {
      gap: 1rem;
      height: 25rem;
      align-content: center;
    }
    .select .geser {
      flex-wrap: wrap;
      padding-right: 0;
      mask-image: none;
    }
    .baris {
      align-items: start;
    }
    .baris span {
      line-height: 44px;
    }
    .bagian.bagian button {
      flex: 1 0 22%;
    }
  }
  .ganti {
    min-height: 48px;
    border: 2px solid #8a4a2b;
    border-radius: 12px;
    background: none;
    color: #43120f;
    font: 600 1rem var(--body);
    cursor: pointer;
  }
  /* Pose berjajar satu baris dan bisa digeser, supaya fotonya tetap terlihat. */
  .pose {
    flex-basis: 100%;
    display: flex;
    gap: 0.4rem;
    padding: 4px;
    overflow-x: auto;
    scrollbar-width: none;
  }
  .pose button {
    flex: none;
  }
  .card a,
  .sheet a:not(.go) {
    color: #8c1f1f;
    font-size: 0.92rem;
  }

  .go {
    display: inline-flex;
    justify-content: center;
    align-items: center;
    min-height: 50px;
    padding: 0.5rem 1.8rem;
    border: 2px solid #5a1216;
    border-radius: 999px;
    background: #b3262b;
    color: #fff3d9;
    box-shadow: 0 4px 0 #5a1216;
    font: 600 1.02rem var(--body);
    text-decoration: none;
    cursor: pointer;
  }
  .go:active {
    translate: 0 3px;
    box-shadow: 0 1px 0 #5a1216;
  }
  .go:disabled {
    opacity: 0.7;
    cursor: wait;
  }

  .hud {
    position: fixed;
    top: max(0.8rem, env(safe-area-inset-top));
    left: 0.8rem;
    width: min(13.5rem, 100% - 5.6rem);
  }
  .chip {
    display: grid;
    gap: 0.45rem;
    width: 100%;
    min-height: 52px;
    padding: 0.5rem 0.8rem 0.6rem;
    border: 2px solid #8a4a2b;
    border-radius: 16px;
    background: rgb(255 243 217 / 0.94);
    color: #43120f;
    font: 600 0.95rem var(--body);
    text-align: left;
    box-shadow: 0 3px 0 rgb(90 40 20 / 0.3);
    cursor: pointer;
  }
  .row {
    display: flex;
    justify-content: space-between;
    gap: 0.6rem;
    line-height: 1.2;
  }
  .row b {
    color: #b3262b;
  }
  .stamps {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: 1fr;
    gap: 3px;
  }
  .stamps i {
    height: 6px;
    border-radius: 3px;
    background: #e3c89a;
    transition: background 0.4s;
  }
  .stamps i.on {
    background: #b3262b;
  }

  .melati {
    width: fit-content;
    margin-top: 0.4rem;
    padding: 0.2rem 0.75rem;
    border: 2px solid #8a4a2b;
    border-radius: 12px;
    background: rgb(255 243 217 / 0.94);
    color: #43120f;
    font: 400 0.88rem/1.6 var(--body);
  }
  p.melati {
    float: left;
    margin-right: 0.4rem;
  }
  button.melati {
    min-height: 44px;
    background: #f2bb45;
    cursor: pointer;
  }
  .menu {
    position: fixed;
    top: calc(max(0.9rem, env(safe-area-inset-top)) + 56px);
    right: max(0.9rem, env(safe-area-inset-right));
    width: 48px;
    height: 48px;
    padding: 0;
    border: 2px solid #8a4a2b;
    border-radius: 50%;
    background: #fff3d9;
    color: #5a1216;
    font: 600 0.8rem var(--body);
    cursor: pointer;
  }
  .menu.kamera {
    right: calc(max(0.9rem, env(safe-area-inset-right)) + 56px);
    display: grid;
    place-items: center;
  }
  .toast {
    position: fixed;
    top: calc(max(0.8rem, env(safe-area-inset-top)) + 7rem);
    left: 50%;
    width: max-content;
    max-width: calc(100% - 2rem);
    padding: 0.6rem 1.1rem;
    border-radius: 14px;
    background: #5a1216;
    color: #fff3d9;
    text-align: center;
    translate: -50% -0.6rem;
    opacity: 0;
    pointer-events: none;
    transition: 0.25s;
  }
  @media (max-height: 480px) and (min-width: 560px) {
    .toast {
      top: max(0.8rem, env(safe-area-inset-top));
      left: calc(50% + 4.6rem);
      max-width: calc(100% - 24.5rem);
    }
  }
  .toast.show {
    translate: -50% 0;
    opacity: 1;
  }
  .acts {
    position: fixed;
    right: 1rem;
    bottom: calc(max(2.3rem, env(safe-area-inset-bottom)) + 4.6rem);
    display: grid;
    grid-template-columns: 62px 62px;
    gap: 0.5rem;
  }
  @media (max-height: 480px) and (min-width: 560px) {
    .acts.full {
      grid-template-columns: repeat(4, 62px);
    }
  }
  /* Tangan penuh: pilihan untuk makanan yang dibawa. */
  .acts.naik {
    translate: 0 -3.9rem;
  }
  /* Layar pendek: dua tombol bertumpuk tidak muat, jadi hanya yang di tempat ini. */
  @media (max-height: 430px) {
    .acts.naik {
      translate: none;
    }
    .prompt .dua {
      display: none;
    }
  }
  .acts.full {
    gap: 0.4rem 0.5rem;
  }
  .acts.full button {
    font-size: 0.78rem;
  }
  .acts.full button.deed {
    font-size: 0.85rem;
  }
  .acts.full p {
    grid-column: 1 / -1;
    padding: 0.2rem 0.5rem;
    border-radius: 8px;
    background: #fff3d9;
    color: #43120f;
    font-size: 0.88rem;
    font-weight: 600;
    text-align: center;
  }
  .acts button {
    width: 62px;
    height: 62px;
    border: 2px solid #5a1216;
    border-radius: 50%;
    background: #f2bb45;
    color: #43120f;
    padding: 0;
    font: 600 0.8rem var(--body);
    box-shadow: 0 3px 0 #8a4a2b;
    touch-action: manipulation;
    cursor: pointer;
  }
  .acts button:active,
  .acts button.deed:active {
    translate: 0 2px;
    box-shadow: 0 1px 0 #8a4a2b;
  }
  :global(body button.music.music) {
    border: 2px solid #8a4a2b;
    background: #fff3d9;
    color: #5a1216;
  }
  /* Aksi khas tempat ini: satu kapsul selebar dua tombol bulat di bawahnya. */
  .acts button.deed {
    grid-column: 1 / -1;
    width: 100%;
    height: 48px;
    padding: 0;
    border-radius: 999px;
    background: #b3262b;
    color: #fff3d9;
    box-shadow: 0 3px 0 #5a1216;
    font-size: 0.9rem;
    white-space: nowrap;
    animation: pop 0.28s cubic-bezier(0.2, 1.4, 0.4, 1);
  }
  .pads {
    position: fixed;
    inset: auto 0 max(1.4rem, env(safe-area-inset-bottom));
    width: min(100% - 1.5rem, 25rem);
    margin: 0 auto;
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 0.6rem;
  }
  .pads button:not(.go) {
    aspect-ratio: 1;
    border: 3px solid #8a5a1e;
    border-radius: 50%;
    background: radial-gradient(circle, #ffe9a8 0 26%, #c98f2c 27% 31%, #f2bb45 32%);
    color: #5a1216;
    font: 700 1.1rem var(--body);
    box-shadow: 0 4px 0 #8a5a1e;
    touch-action: manipulation;
    user-select: none;
    cursor: pointer;
  }
  .pads button:not(.go):active {
    translate: 0 3px;
    box-shadow: 0 1px 0 #8a5a1e;
  }
  .pads .go {
    grid-column: 1 / -1;
    justify-self: center;
  }
  .flash {
    position: fixed;
    inset: 0;
    background: #fff;
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.6s;
  }
  .flash.on {
    opacity: 1;
    transition: none;
  }

  .yt {
    position: fixed;
    left: -9999px;
    width: 200px;
    height: 200px;
  }
  .credit {
    margin: 0 0 0.6rem;
    font-size: 0.85rem;
  }
  .sr {
    position: fixed;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  .steer {
    position: fixed;
    inset: auto 0 max(1rem, env(safe-area-inset-bottom));
    width: fit-content;
    max-width: calc(100% - 1rem);
    margin: 0 auto;
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    align-items: center;
    gap: 0.7rem;
    padding-bottom: 4px;
    animation: rise 0.45s ease-out;
  }
  .steer .go {
    padding-inline: 1.4rem;
  }
  .gold.gold {
    background: #f2bb45;
    color: #43120f;
  }
  .steer form {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 0.6rem;
    width: min(26rem, 100vw - 1rem);
    padding: 0.8rem;
    border: 3px solid #8a4a2b;
    border-radius: 18px;
    background: #fff3d9;
    color: #43120f;
  }
  /* Papan ketik terbuka: formulir dipadatkan supaya papan ucapannya tetap terlihat. */
  .steer.ringkas form {
    gap: 0.35rem;
    padding: 0.55rem 0.7rem;
  }
  .steer.ringkas :is(input, textarea) {
    padding-block: 0.3rem;
  }
  .steer.ringkas textarea {
    height: 3.7rem;
  }
  .steer label,
  .steer form .note {
    grid-column: 1 / -1;
    font-size: 0.9rem;
    font-weight: 600;
  }
  .steer input,
  .steer textarea {
    display: block;
    width: 100%;
    margin-top: 0.2rem;
    padding: 0.5rem 0.7rem;
    border: 2px solid #8a4a2b;
    border-radius: 10px;
    background: #fffaf0;
    color: #43120f;
    font: 400 1rem/1.4 var(--body); /* 16px: di bawah itu iPhone memperbesar halaman */
    resize: none;
  }
  .steer :is(input, textarea):focus-visible {
    outline: 3px solid #b3262b;
    outline-offset: 1px;
  }
  .steer form .note {
    color: #8c1f1f;
  }
  .steer .hint.note {
    flex-basis: 100%;
  }
  .steer .count {
    padding: 0.2rem 0.5rem;
    border-radius: 8px;
    background: #fff3d9;
    color: #43120f;
    font-weight: 600;
  }
  .steer .hint {
    text-align: center;
  }
  .steer .round {
    background: #fff3d9;
  }
  .steer .round:disabled {
    opacity: 0.5;
    cursor: default;
  }
  .stick {
    position: fixed;
    left: 1.1rem;
    bottom: max(1.2rem, env(safe-area-inset-bottom));
    width: 124px;
    height: 124px;
    display: grid;
    place-items: center;
    border: 2px solid rgb(138 74 43 / 0.7);
    border-radius: 50%;
    background: rgb(255 243 217 / 0.55);
    touch-action: none;
  }
  /* Jempol yang meleset sedikit dari lingkarannya tetap memegang tuas. */
  .stick::before {
    content: '';
    position: absolute;
    inset: -18px;
    border-radius: 50%;
  }
  .stick.aktif {
    bottom: auto;
    background: rgb(255 243 217 / 0.8);
  }
  /* Dua jempol bekerja bersamaan: browser tidak boleh mengira ini cubitan, geseran halaman, atau memilih tulisan. */
  .stick,
  .acts,
  .acts button,
  .prompt .go,
  .hud > *,
  .menu {
    touch-action: none;
    user-select: none;
    -webkit-user-select: none;
    -webkit-touch-callout: none;
  }
  .stick i {
    width: 56px;
    height: 56px;
    border: 2px solid #5a1216;
    border-radius: 50%;
    background: #f2bb45;
  }
  .prompt {
    position: fixed;
    right: 1rem;
    left: calc(124px + 1.8rem);
    bottom: max(2.3rem, env(safe-area-inset-bottom));
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 0.6rem;
    pointer-events: none;
  }
  .prompt .lanjut {
    background: #fff3d9;
    color: #43120f;
  }
  .prompt > * {
    pointer-events: auto;
    animation: pop 0.28s cubic-bezier(0.2, 1.4, 0.4, 1);
  }
  .prompt .go {
    padding-inline: clamp(1rem, 5vw, 1.8rem);
    white-space: nowrap;
  }
  @media (max-width: 379px) {
    .prompt .go {
      padding-inline: 0.6rem;
      font-size: min(0.92rem, 4.3vw);
    }
  }
  @keyframes pop {
    from {
      scale: 0.7;
      opacity: 0;
    }
  }
  .prompt .hint {
    pointer-events: none;
  }
  .hint {
    padding: 0.5rem 0.8rem;
    border-radius: 14px;
    background: #fff3d9;
    color: #43120f;
    font-size: 0.88rem;
    text-align: right;
  }

  .sheet {
    width: min(100% - 1.5rem, 30rem);
    max-width: none;
    max-height: 88dvh;
    padding: 0;
    border-radius: 24px;
    overflow: hidden;
  }
  /* Judul dan pilihan pulang tetap di tempat, hanya isinya yang bergulir. */
  .sheet[open] {
    display: grid;
    grid-template-rows: auto minmax(0, 1fr) auto;
  }
  .sheet header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.7rem 0.8rem 0.5rem 1.1rem;
  }
  .sheet header .round {
    width: 44px;
    height: 44px;
    background: none;
  }
  .sheet .isi {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 1rem;
    padding: 0.2rem 1.1rem 1rem;
    overflow-y: auto;
    overscroll-behavior: contain;
  }
  .sheet footer {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: 0.6rem;
    padding: 0.8rem 1.1rem 1.1rem;
    border-top: 2px solid #e3c89a;
  }
  .sheet footer .go {
    padding-inline: 1.1rem;
    white-space: nowrap;
  }
  .jumlah {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    margin-bottom: -0.5rem;
    font-size: 0.92rem;
  }
  .jumlah b {
    font-size: 1rem;
    font-weight: 600;
  }
  /* Di menu, pilihannya satu baris penuh yang terbagi rata. */
  .sheet .adat {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.4rem 0;
  }
  .sheet .adat span {
    grid-column: 1 / -1;
    margin: 0;
    font-size: 1rem;
    font-weight: 600;
  }
  .sheet .adat button {
    padding: 0;
    border-radius: 0;
    margin-left: -2px;
  }
  .sheet .adat span + button {
    margin-left: 0;
    border-radius: 12px 0 0 12px;
  }
  .sheet .adat button:last-child {
    border-radius: 0 12px 12px 0;
  }
  .sheet .adat.empat {
    gap: 0.4rem;
  }
  .sheet .adat.empat button {
    margin: 0;
    border-radius: 12px;
  }
  .sheet[open] {
    animation: rise 0.3s ease-out;
  }
  @keyframes rise {
    from {
      translate: 0 1.5rem;
      opacity: 0;
    }
  }
  .sheet::backdrop {
    background: rgb(67 18 15 / 0.35);
  }
  .sheet h2 {
    font-size: 2.1rem;
    line-height: 1;
    color: #b3262b;
  }
  /* Kartu pamit di depan gerbang yang sudah tertutup (gerbangnya z-index 50). */
  .pamit {
    position: fixed;
    z-index: 51;
    top: 50%;
    left: 50%;
    width: min(21rem, 100vw - 3rem);
    display: grid;
    justify-items: center;
    gap: 0.8rem;
    padding: 1.2rem 1.2rem 1.5rem;
    translate: -50% -50%;
    border: 6px solid #f2bb45;
    outline: 3px solid #5a1216;
    background: #fff3d9;
    color: #43120f;
    text-align: center;
    animation: datang 0.4s 2.6s backwards;
  }
  .pamit h2 {
    color: #b3262b;
    font-size: 3rem;
    line-height: 1.1;
  }
  @keyframes datang {
    from {
      opacity: 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .pamit {
      animation-delay: 0.3s;
    }
  }
  .places {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.4rem;
  }
  .places button {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    width: 100%;
    min-height: 46px;
    padding: 0 0.5rem;
    border: 0;
    border-radius: 12px;
    background: #f8e2b8;
    color: inherit;
    font: 500 0.95rem/1.15 var(--body);
    text-align: left;
    cursor: pointer;
  }
  .places button:hover {
    background: #f4d596;
  }
  /* Cap kecil: lingkaran kosong, lalu terisi dan bercentang setelah tempatnya dibuka. */
  .places svg {
    flex: none;
    fill: none;
    stroke: #b98a5a;
    stroke-width: 2;
  }
  .places path {
    stroke: none;
  }
  .places .on circle {
    fill: #b3262b;
    stroke: #b3262b;
  }
  .places .on path {
    stroke: #fff3d9;
    stroke-width: 2.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
</style>
