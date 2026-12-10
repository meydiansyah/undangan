<script>
  // Rangkaian bunga di empat sudut layar, tetap di tempat saat halaman bergulir.
  // Aset dari tema undangan referensi (sudahnikah/indoinvite, media 1734939*), 176 x 176 px.
  const sudut = ['kiri-atas', 'kanan-atas', 'kiri-bawah', 'kanan-bawah']
</script>

<div class="bunga" aria-hidden="true">
  {#each sudut as s}
    <img class={s} src="/img/bunga/{s}.webp" alt="" width="176" height="176" decoding="async" />
  {/each}
</div>

<style>
  /* Di atas konten tapi tidak menangkap klik; tombol musik (z-index 10) tetap di atasnya. */
  .bunga {
    position: fixed;
    inset: 0;
    z-index: 5;
    pointer-events: none;
  }
  img {
    position: absolute;
    /* Aset aslinya 176 px; diperbesar sampai 260 px masih wajar, lebih dari itu mulai buram. */
    width: min(30vw, 260px);
    height: auto;
  }
  .kiri-atas {
    top: 0;
    left: 0;
  }
  .kanan-atas {
    top: 0;
    right: 0;
  }
  .kiri-bawah {
    bottom: 0;
    left: 0;
  }
  .kanan-bawah {
    bottom: 0;
    right: 0;
  }
  /* Di HP cukup sepasang diagonal yang lebih kecil, supaya tepi layar tidak sesak dan teks tidak tertimpa. */
  @media (max-width: 640px) {
    img {
      width: 36vw;
    }
    .kanan-atas,
    .kiri-bawah {
      display: none;
    }
  }
</style>
