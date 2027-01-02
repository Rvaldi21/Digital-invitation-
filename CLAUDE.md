# CLAUDE.md — Catatan Proyek Undangan Digital

File ini dibaca otomatis oleh Claude. Isinya: tujuan proyek, keputusan yang
sudah diambil, status terakhir, dan aturan kerja. **Perbarui bagian "Status"
setiap kali ada langkah besar yang selesai.**

---

## 1. Tujuan proyek

Usaha sampingan: **jasa website undangan digital** (utamanya pernikahan) yang
dijual ke banyak pelanggan dari satu sistem.

**Nama usaha: Bebarengan** (dipilih 2 Jan 2027; artinya *bersama-sama*). Nama sebelumnya **Lawangsari**
(hanya dipakai pada 2 Jan 2027).
Nama lama **Njagong** (Okt 2026 – Jan 2027) sudah tidak dipakai. Ulem, Kawungan, Roncean, dan Dhaup
pernah dibahas dan dicoret.
Alamat situs & subdomain Cloudflare MASIH `lawangsari` (mengganti subdomain mematikan link lama & ikut mengubah
`ninjasagakamui-web`). Domain bebarengan.com, .id, dan .my.id sudah dimiliki orang lain.
Akun: Instagram & TikTok `bebarengan.undang` (diganti 2 Jan 2027; nama pengguna TikTok hanya bisa diganti sekali per 30
hari, nama tampilan TikTok masih "Lawangsari | Undangan Digital" sampai bisa diubah 9 Jan 2027).

**JANGAN menampilkan nomor WA pemilik** di gambar, video, keterangan, atau bio promosi, **maupun di situs & repo
ini** (permintaan pemilik 2 Jan 2027). Pesanan masuk lewat DM Instagram/TikTok: tombol `.js-pesan` di
beranda membuka kotak pilihan + menyalin isi pesan (`BERANDA.PESAN`).

**Konten promosi** di folder `promosi/` (tidak ikut terbit di situs): `instagram/` dibuat oleh
`alat/konten-instagram.js`, `tiktok/` video pembuka undangan. Harga di gambar harus sama dengan config.js.

**Konten otomatis** (2 Jan 2027): semua ide & jadwal mingguan di `promosi/bank-konten.js` (Selasa, Kamis, Minggu
Instagram; Rabu, Sabtu TikTok; 19.00 WIB). `node alat/konten-otomatis.js <Senin pertama> <jumlah minggu>`
membuat kalender, gambar, video & keterangan di `promosi/jadwal/` (tidak masuk GitHub). Ide dihitung dari
minggu ke berapa, jadi bulan berikutnya otomatis lanjut: desain & tips/pilihan berulang setelah 15 / 8 / 7 minggu,
video setelah 7,5 minggu. Terbitnya lewat fitur jadwal bawaan: Instagram web (sakelar "Jadwalkan konten"), TikTok Studio
("Jadwalkan"). Komputer pemilik memakai zona waktu Tokyo: 19.00 WIB = 21.00 di layar. Di TikTok nyalakan
"Ungkapkan konten posting" → "Merek Anda"; di Instagram jangan nyalakan bagikan ke Facebook pribadi.
Instagram hanya menerima jadwal paling jauh 29 hari ke depan (kurang sedikit), jadi jadwalkan bulan berikutnya
setelah tanggal 2.

**Identitas visual:** logo = bunga kawung emas `#B08D57` (sama dengan `web/favicon.svg`),
warna utama biru nila `#1F2A44`, huruf Instrument Serif. Foto profil IG & TikTok yang
dipilih pemilik: versi **Nila** (`web/promosi/bebarengan-profil-nila.png`, 1080×1080;
salinan di `G:\Digital-invitation--main\Aset Bebarengan\`). Varian krem & logo-saja
juga ada di `web/promosi/`.

- Satu template dipakai ulang untuk banyak pelanggan; data tiap pelanggan
  (nama, tanggal, foto, lokasi, rekening) disimpan di database.
- Pemilik mengelola semua undangan lewat **panel admin**.
- Pemilik juga akan memakainya untuk undangan pernikahannya sendiri sebagai
  contoh portofolio pertama.
- Nanti bisa diperluas ke: undangan ulang tahun, aqiqah, khitanan, syukuran;
  menu digital QR untuk kafe; halaman link-in-bio UMKM.
- Strategi jualan: 2–3 template, contoh nyata, promosi lewat Instagram/TikTok.
  Bisa jadi pembeda: desain unik, harga terjangkau, layanan cepat.
  Tentukan batas revisi ke pelanggan sejak awal.

### Fitur undangan yang dibutuhkan
Nama tamu personal di link, sampul, hitung mundur, acara + peta, galeri foto,
musik, RSVP + ucapan, amplop digital (nomor rekening + QRIS).

### Siapa mengedit undangan (keputusan penting)
- **Opsi 1 (SEKARANG):** hanya admin yang mengedit. Pelanggan kirim data/foto
  lewat WhatsApp, admin memasukkan lewat panel admin.
- **Opsi 2 (NANTI):** pelanggan punya login sendiri dan bisa mengedit undangan
  miliknya (foto, rekening, QRIS, lihat RSVP). Database SUDAH dirancang untuk
  ini: cukup isi kolom `owner_id` undangan dengan akun pelanggan.
- Jalan tengah yang pernah dibahas: form isian untuk pelanggan, admin menyetujui.

---

## 2. Tentang pemilik & cara bekerja dengannya

- Pemula di web development. Belajar sambil membangun (project-first).
- Bahasa percakapan: **Bahasa Indonesia**, sederhana, tanpa istilah berlebihan.
- Suka **analogi** dan pengecekan bertahap ("sudah jalan? kirim screenshot").
- Mau output **siap copy-paste**, langkah demi langkah.
- Semua nilai yang bisa diubah harus **terkumpul di satu tempat dan diberi label
  jelas** (lihat `web/assets/js/config.js`, bagian PENGATURAN di file SQL).
- Kode dipisah ke **file-file terpisah yang rapi**, bukan satu file besar.
- Sering bekerja **hanya dari HP**: panel admin harus **mobile-first**
  (tombol besar, form satu kolom). Langkah di dashboard (Supabase, Cloudflare,
  GitHub) perlu dijelaskan untuk browser HP (mode "Situs desktop" membantu).
- Pengguna Windows.

---

## 3. Batasan: modal Rp0

Semua harus memakai paket gratis sampai ada pemasukan.

| Kebutuhan | Pilihan | Catatan |
|---|---|---|
| Database, login, file | Supabase Free | 500 MB DB, 1 GB file, **5 GB bandwidth/bulan**, project dijeda setelah ~1 minggu tidak aktif (bisa di-resume) |
| Hosting | Cloudflare (Workers/Pages) | Gratis dan boleh komersial |
| Kode | GitHub (repo public) | |
| Domain | subdomain gratis dulu | domain `.my.id`/`.com` dibeli setelah ada pemasukan |

- **JANGAN pakai Vercel Hobby**: ketentuannya melarang penggunaan komersial.
- Bandwidth foto paling cepat habis. Wajib: **kompres foto ke WebP ±100–200 KB
  saat upload (di browser, otomatis di panel admin)** dan `loading="lazy"`.

---

## 4. Keputusan teknis

- Website **statis** HTML/CSS/JS tanpa framework dan tanpa build step.
- Halaman tamu memanggil Supabase lewat `fetch` langsung (tanpa library).
- Link undangan: `/undangan/?u=<slug>&to=<nama tamu>`
  (query string dipilih karena pasti jalan di semua hosting; link "cantik"
  seperti `/aldi-alfin` belum diuji).
- `?u=demo`, atau config Supabase kosong → **mode demo** dengan data contoh.
- Desain template "klasik": biru nila `#1F2A44`, kertas hijau pucat `#EEF1EC`,
  hijau daun `#3E5C4A`, emas prada `#B08D57`, motif batik **kawung**;
  huruf Instrument Serif (judul) + Plus Jakarta Sans (teks). Diatur di `:root`
  pada `web/assets/css/undangan.css`.
- **Sistem template** (15 template: klasik, rustic, islami, jawa, modern, taman, keraton, minang,
  pantai, bali, megamendung, batak, langit, deco, sakura):
  - Daftar & teks khusus tiap template di `config.js → TEMPLATES`
    (label, description, color, TEXT opsional, QUOTE opsional).
  - HTML sama untuk semua template. `undangan.css` = tampilan dasar + klasik,
    memakai token peran di `:root` (`--gelap --latar --utama --aksen --kartu
    --redup --garis --motif --ornamen --sampul-* --gelap-lapis --foto-sudut`).
  - Template lain = `assets/css/template-<nama>.css` yang hanya menimpa token +
    sedikit gaya; dimuat oleh undangan.js sesuai `invitations.template`,
    halaman baru tampil setelah CSS-nya siap. Huruf via `@import` Google Fonts.
  - Motif latar (pola berulang) = SVG kecil sebagai data URI di file template;
    kalau mengubah, tulis SVG-nya lalu encode `<`→%3C, `>`→%3E, `#`→%23.
  - **Hiasan khas** tiap template = file SVG di `web/assets/hiasan/<template>-*.svg`,
    dipasang lewat token `--pemisah`, `--hiasan-sudut`, `--hiasan-atas`,
    `--hiasan-bawah`, `--hiasan-bingkai`, `--bingkai-garis`, `--ikon-sampul`
    (+ ukurannya). Wadahnya: `.hiasan` di sampul & penutup, `.cover__ikon`,
    `.cover__script` (teks dari `TEMPLATES.<nama>.SCRIPT`), `.cover__monogram`,
    `.cover__date`. Klasik: sudut kawung + bingkai garis. Rustic: buket mawar di
    2 sudut. Islami: gapura + lentera + siluet masjid + kaligrafi "بارك الله لكما"
    (huruf Aref Ruqaa). Jawa: gunungan + pita parang + sulur sudut + aksara Jawa
    "ꦥꦮꦶꦮꦲꦤ꧀" (Noto Sans Javanese). Modern: monogram inisial + bingkai garis
    (tanpa foto) + kala lili putih di sudut kanan atas.
    Taman (terinspirasi referensi punakawandigital.in, gambar buatan sendiri):
    bunga cat air (peach/blush/krem + daun kayu putih), gapura taman berkabut,
    burung, kelopak berjatuhan; huruf Cormorant Garamond + Great Vibes + Quicksand.
    Keraton / Jawa mewah (3 Nov 2026, terinspirasi video TikTok @king.invitation,
    gambar buatan sendiri): template GELAP (`--gelap` = krem untuk teks, `--latar` = hitam
    kopi, `--hitam` untuk sampul/hitung mundur/penutup), tulisan emas berkilau
    (`--emas-kilau`, background-clip text), ranting melati emas di sudut, gunungan emas,
    pita batik kawung, kartu acara bertepi emas bercahaya, hitung mundur kotak emas,
    amplop kartu krem; huruf Marcellus + Pinyon Script + Jost. **Foto sampul memenuhi
    layar sampul**: undangan.js memberi `#cover` kelas `cover--foto` + variabel
    `--foto-sampul` bila `cover_photo_path` ada — hanya template yang mengatur
    `.cover--foto` (sekarang keraton) yang memakainya. Tanpa foto → gunungan di tengah.
    Di keraton, foto sampul juga jadi **latar diam semua layar** (`html.foto-sampul`,
    lapisan gelap tembus pandang — ketebalannya diatur di template-keraton.css) dan
    kartu acara/cerita/ucapan dibuat kaca buram tembus pandang.
    Di layar melebar (`min-aspect-ratio: 1/1`, mis. PC) foto sampul & latar diam tampil
    UTUH di tengah (`contain`, lewat `::after`) + sisi kiri-kanan salinan foto buram gelap
    (`::before`) — tanpa ini foto tegak diperbesar & hanya bagian atas terlihat (7 Nov 2026).
    Aturan di file template yang menimpa `.hiasan > span` harus memakai selektor
    `.hiasan > .hiasan__x` (kalau tidak, kalah kuat).
  - **Gambar contoh** tiap template: `web/assets/contoh-template/<nama>.jpg`
    (sampul demo 390×844), dipakai di pilihan template panel admin (kartu bergambar,
    geser ke samping) & katalog beranda. Buat ulang dengan
    `alat/foto-contoh-template.js` setiap tampilan template berubah.
  - **Undangan per layar** (28 Okt 2026, permintaan pemilik "1 layar biar fokus"):
    setiap `<section>` di `undangan/index.html` minimal 100svh, isinya di tengah,
    `scroll-snap-type: y proximity` setelah dibuka. Urutan layar: pembuka
    (`#s-pembuka`: foto bingkai gapura/motif, nama, tanggal) → ayat (`#quote-section`,
    hanya bila template punya QUOTE) → mempelai (`#s-mempelai`) → hitung mundur →
    acara → galeri → amplop → RSVP & ucapan → penutup.
    **7 Nov 2026 (permintaan pemilik: ruang kosong terlalu banyak):** hanya layar
    pembuka & penutup yang tetap 100svh; bagian lain setinggi isinya. Diatur token
    `--bagian-tinggi` (auto / 100svh), `--bagian-jarak-atas/bawah` di `:root` undangan.css.
    **Lalu (7 Nov 2026, contoh video IG punakawandigital): mode geser per layar** —
    `config.js → GULIR: 'per-layar'` (bawaan) / `'bebas'`. Per-layar: html diberi kelas
    `gulir-layar` → tiap bagian 100svh, `scroll-snap-type: y mandatory` + `scroll-snap-stop:
    always` (HP: sekali geser = satu bagian), dan `setupPaging()` di undangan.js menangani
    roda mouse/touchpad PC (sekali scroll = pindah bagian; bagian lebih tinggi dari layar
    digulir dulu sampai ujung). Mode ini tetap aktif walau "kurangi gerakan" menyala.
    Perpindahan memakai `glideTo()` (animasi rAF buatan sendiri, ease-in-out, lama =
    `config.js → GULIR_LAMA`), BUKAN smooth scroll bawaan browser — yang bawaan mati
    kalau efek animasi Windows mati (komputer pemilik) → terasa kaku. Menu bawah juga
    memakai `glideTo()`. Selama meluncur, scroll-snap dimatikan sementara (inline style).
  - **Latar diam** `.layar` (position fixed di belakang `#main`): token `--layar-gambar`,
    `--layar-sudut` (bawaan = `--hiasan-sudut`), `--layar-atas/bawah`, `--layar-redup`,
    `--layar-kelopak` (kelopak jatuh, hanya taman).
  - **Animasi**: elemen ber-`data-anim="naik|turun|kiri|kanan|zoom|pudar"` muncul saat
    terlihat (IntersectionObserver di undangan.js, dimulai setelah tombol buka ditekan,
    bergantian 0,12 dtk). Sampul: isi muncul satu per satu; hiasan sudut bergoyang;
    foto pembuka zoom pelan. Mode "kurangi gerakan" (efek animasi Windows mati, hemat
    baterai di HP) → isi tetap MEMUDAR masuk tapi tanpa bergeser/bergoyang/kelopak
    (kelas `anim--lembut`). Komputer pemilik efek animasi Windows-nya MATI, jadi di sana
    hanya terlihat versi memudar. Persiapan animasi (`prepareAnimations`) dipasang
    sebelum sampul dibuka, pengamatan (`startAnimations`) setelah dibuka — kalau
    bersamaan, layar pertama tidak bergerak.
    `#main` diberi `overflow-x: clip` — WAJIB: tanpa itu elemen yang masuk dari
    samping membuat halaman melebar di HP & menu bawah terdorong keluar layar.
  - **Pembaruan UI/UX** (30 Des 2026, ide dari repo GitHub berlisensi MIT, kode & gambar
    buatan sendiri):
    - Foto tiap mempelai di layar Mempelai (`.person__foto`, bentuk: token
      `--mempelai-sudut`); kosong → nama saja. Diisi di tab Foto & musik (kompres ±80 KB).
    - Layar hitung mundur: kalender bulan acara (token `--tanda`, `--tanda-teks`), tombol
      Google Calendar, dan file .ics (iPhone/Outlook). Nama tamu tidak ikut di link kalender.
    - `TEMPLATES.<nama>.SLIDE_SAMPUL` (keraton, modern): foto sampul memenuhi layar &
      bergantian dengan foto galeri paling depan (`SLIDE_JUMLAH`, `SLIDE_JEDA`); berhenti
      saat undangan dibuka. Lapisan & filter foto: `--slide-lapis`, `--slide-saring`.
      Modern + foto sampul = foto hitam-putih, tulisan rata kiri bawah.
    - `TEMPLATES.<nama>.AMPLOP` (rustic, taman): sampul amplop, nama tamu di muka amplop,
      inisial di segel; saat dibuka surat berisi foto naik. Warna: `--amplop-*`, `--segel`.
    - Demo memakai ilustrasi pasangan sesuai gaya template (`demoPhotos()` di demo-data.js:
      umum / jawa / islami).
  - **Latar PC** (≥ 60rem, 30 Des 2026, permintaan pemilik "jangan polos"): klasik, rustic,
    islami, jawa, modern = isi di kolom tengah (`--kolom`), kiri-kanan motif template
    (token `--sisi-warna`, `--sisi-lapis`, `--sisi-bingkai`; aturan bersama di undangan.css).
    Modern dengan foto sampul: foto hitam-putih di kedua sisi. HP tidak berubah.
  - **Susunan khas tiap template** (30 Des 2026; dulu semua sama, hanya beda warna). HTML tetap
    sama, bedanya di CSS bagian "Susunan khas" (klasik di undangan.css, lainnya di file
    masing-masing): klasik = acara dalam satu piagam berbingkai ganda; rustic = foto polaroid
    miring + kartu dijahit; islami = lengkung mihrab; jawa = kepala kartu sogan + pita parang;
    modern = majalah rata kiri, tanpa kotak, foto hitam-putih; taman = foto bentuk kelopak +
    bunga di atas kartu; keraton = pendopo joglo (atap `hiasan/keraton-joglo.svg` di atas
    kartu mempelai & acara, mempelai berdampingan dalam gapura di papan gelap, pita batik
    tegak sebagai garis waktu cerita, galeri berbingkai emas ganda);
    minang = papan beratap gonjong, pita pucuk rebung di tepi kartu acara, garis waktu tiga
    warna marawa; pantai = foto batu pantai zig-zag, kepala kartu bertepi ombak. Miring memakai properti `rotate`, BUKAN
    `transform` (transform dipakai animasi masuk).
  - **Sampul klasik = etiket kain batik** (30 Des 2026): kain kawung penuh
    (`hiasan/klasik-kain.svg`), label kertas `klasik-etiket.svg` lewat border-image, foto
    sampul dalam medali (`.cover__ikon`) berhias kawung emas timbul; tanpa foto → hiasannya saja.
  - **Gambar timbul** (30 Des 2026, usul pemilik): dibuat di ChatGPT lewat akun pemilik (PNG
    transparan), dipotong & dikompres ke WebP ≤ ±130 KB di `web/assets/hiasan/`:
    `klasik-kawung.webp`, `pantai-sudut.webp`, `minang-rumah.webp`, `rustic-buket.webp`,
    `islami-lentera.webp`, `islami-masjid.webp`, `jawa-gunungan.webp`, `taman-bunga.webp`,
    `keraton-sudut.webp`, `modern-lili.webp` (hanya sudut kanan atas, sampul & penutup).
    SVG lama bernama sama (+ `islami-kubah.svg`) sudah tidak dipakai. Prompt ke ChatGPT harus
    meminta latar transparan asli; kadang hasilnya kotak-kotak palsu → minta ulang.
  - **Minang** (30 Des 2026): rumah gadang (`.cover::after`), umbul-umbul marawa, pita pucuk
    rebung diam di tepi atas & bawah layar (`body::before/::after`, di depan isi); demo
    memakai ilustrasi gaya `minang` (saluak & suntiang). Huruf Yeseva One + Mulish.
  - **Pantai senja** (30 Des 2026): matahari di ufuk (letaknya token `--ufuk`), tiga lapis
    ombak bergerak, pelepah kelapa. Huruf Forum + Figtree.
  - **Enam template tambahan** (31 Des 2026, permintaan "minimal 15"). Gambarnya dibuat oleh
    `alat/gambar-hiasan.js` (SVG + filter cahaya → WebP timbul), jadi tidak perlu ChatGPT:
    - bali: candi bentar yang bergeser membuka saat tombol ditekan (`--gerbang` = tingginya),
      penjor, kamboja, kain poleng (`--poleng`). Huruf Rozha One + Mukta. (Diperbarui, lihat bawah.)
    - megamendung: awan biru bertingkat (gambarnya bisa diulang mendatar) yang menyibak saat
      dibuka; awan diam di tepi bawah layar (`body::after`, di depan isi). Bellota + Nunito Sans.
    - batak: kain ulos berumbai (`--kain`, `--jalur`, `--rumbai`), sudut gorga. (Diperbarui, lihat bawah.)
      Patua One + Karla.
    - langit: template GELAP; foto sampul di dalam purnama (`.cover__ikon`), rasi, bintang jatuh.
      Italiana + Outfit.
    - deco: kipas emas (`--kipas`), sinar memancar, sudut bertingkat (`--tangga`). Limelight + Josefin Sans.
    - sakura: matahari merah (`--surya`), dahan timbul, cap 寿, kelopak jatuh. Shippori Mincho + Zen Kaku.
    (Keempatnya diperbarui, lihat bawah.)
    Bali, megamendung & deco: sampul memudar/bergeser, bukan naik (`.cover.is-open { transform: none }`), harus
    selesai < 0,95 dtk karena undangan.js menyembunyikan sampul setelah itu.
    Ilustrasi demo punya gaya `bali` & `batak` (alat/gambar-pasangan.js).
  - **Rustic & Taman diperbarui** (31 Des 2026), gambar dari `alat/gambar-hiasan.js`:
    - rustic: papan kayu (`--kayu`) di sampul, hitung mundur, penutup & sisi PC; nama di kertas
      sobek (`.cover__inner::before`) yang terselip di belakang amplop; foto mempelai dijepit
      di tali; kartu acara berselotip.
    - taman: gapura mawar = `.hiasan__atas` (lengkung) + `.hiasan::before` (tiang, diulang ke
      bawah), lebarnya token `--gapura`; foto mempelai dalam krans bunga; padang bunga diam di
      tepi bawah layar (`body::after`, di depan isi). `taman-latar.svg` sudah tidak dipakai.
  - **Islami & Adat Jawa diperbarui** (31 Des 2026), gambar dari `alat/gambar-hiasan.js`:
    - islami: **suasana akad nikah** (versi langit malam + sabit + lentera + masjid diganti di
      hari yang sama karena menurut pemilik "seperti event Lebaran" → JANGAN pakai unsur itu
      lagi). Gading + sage + emas: dinding keramik zellige gading (`--keramik`), mihrab emas di
      sampul (`--mihrab` = lebarnya; `.hiasan::after` lengkung, `::before` tiang), cincin kawin
      (`--cincin`) & cahaya di `.hiasan__bingkai` yang dipotong `islami-topeng.svg`, mawar putih
      di sudut (`islami-mawar.webp`); foto mempelai dalam relung (`islami-relung*`).
    - jawa: panggung wayang di sampul (`--tirai`, `--lampu` blencong, `--gunungan`, `--gedebog`),
      batik parang timbul (`--batik`), tirai diam di tepi atas layar, foto mempelai dalam bingkai
      kayon (`jawa-kayon*`).
    - `islami-gapura.svg` & `jawa-parang.svg` di sampul sudah diganti (parang.svg masih di penutup).
  - **Minang & Pantai diperbarui** (31 Des 2026), gambar dari `alat/gambar-hiasan.js`:
    - minang: sampul = rumah gadang di kaki gunung kembar saat senja (`minang-gunung.svg`), marawa
      bertiang (`--marawa` tingginya, `--rumah` lebar rumah), hiasan pelaminan di atas
      (`--pelaminan`), songket timbul (`--songket`) di hitung mundur, penutup & sisi PC, atap
      gonjong timbul di atas papan mempelai.
    - pantai: ombak kertas berlapis `pantai-laut-1..3` (jarak geser animasi = 3,2 × tinggi gambar
      supaya mulus), pasir, awan, pinisi (`.hiasan__bingkai`), hitung mundur & penutup di bawah
      laut (karang), foto mempelai dalam lingkaran tali tambang.
  - **Bali & Batak diperbarui** (31 Des 2026), gambar dari `alat/gambar-hiasan.js`:
    - bali: meru tujuh tingkat (`--meru`, di `.hiasan__bingkai`) di antara candi bentar
      (`--gerbang`) yang tetap bergeser membuka; nama tamu di kain prada hijau (`--alas` =
      tingginya, `--prada`), penjor timbul, foto mempelai dinaungi tedung, sisi PC tembok bata.
    - batak: sampul = muka Rumah Bolon di tepi Danau Toba (`--rumah` lebar, `--atap` tinggi atap;
      `.hiasan::after` atap + balok gorga, `::before` dinding papan), ulos tergantung di balok
      (`--kain`), kain ulos penuh (`--tenun`) di hitung mundur, penutup & sisi PC.
    - Di alat gambar: filter cahaya jangan dipasang DI DALAM grup yang diputar/dicerminkan
      (hasilnya hitam) → cerminkan titiknya atau pasang filter di luar.
  - **Mega mendung, Langit, Art deco & Sakura diperbarui** (31 Des 2026), gambar dari
    `alat/gambar-hiasan.js`; dengan ini 15 template sudah memakai gambar timbul:
    - megamendung: matahari berundak + sepasang burung paksi (`.hiasan::before/::after`), kain
      batik penuh (`--kain`) di hitung mundur, penutup & sisi PC, foto mempelai berbingkai awan.
    - langit: cincin emas fase bulan (`langit-fase.webp`, berputar pelan) di foto sampul & foto
      mempelai; lautan awan bergerak (jarak geser animasi = 3,913 × tinggi gambar supaya mulus).
      Pemisah = fase bulan, JANGAN bulan sabit + bintang (kesannya hiasan Lebaran).
    - deco: sampul = sepasang pintu lift yang bergeser membuka (gambar pintu di
      `.hiasan__sudut--kiri-atas`, pintu kanan cerminannya), nama di plakat; `--kipas`,
      `--mahkota` = ukurannya; panel sisik emas (`--sisik`) di bagian gelap & sisi PC.
    - sakura: Gunung Fuji (`--fuji` = lebarnya) & sepasang bangau, foto mempelai dalam kipas
      uchiwa, seigaiha timbul di bagian gelap.
  - **Klasik, Modern & Keraton diperbarui** (2 Jan 2027), gambar dari `alat/gambar-hiasan.js`:
    - klasik: kain kawung emas timbul di sampul & sisi PC (`klasik-kain-timbul`), kawung nila di
      bagian gelap (`klasik-kain-nila`), foto sampul & mempelai dalam medali kawung
      (`klasik-medali`, gambar = 1,4 × lebar foto), sudut timbul.
    - modern: dinding relief gips kala lili (`--relief` putih, `--relief-hitam`); warna dasar gambar
      harus sama dengan `--latar` (#F4F3F1) / #121212. Sisi PC = relief hitam, bukan foto lagi.
    - keraton: gapura ukir + roncean melati di sampul & penutup (`--gapura` = lebarnya), nama
      SEBARIS di bawah supaya wajah tidak tertutup, atap joglo timbul, gunungan emas, sisi PC =
      kain kawung prada. Foto latar diam tetap ada di kolom tengah.
    - Di alat gambar: garis lurus harus `<rect>` (path tanpa tebal tidak kena filter → hilang).
  - **Musik bawaan** (31 Des 2026): 15 instrumental, satu per template, disusun sendiri oleh
    `alat/buat-musik.py` (bebas hak cipta; JANGAN menaruh lagu orang lain di repo).
    File `web/assets/musik/<template>.mp3` (±1 menit, ±0,6–1,2 MB, dari Cloudflare sehingga tidak
    memakai kuota Supabase). Nama & keterangan: `config.js → MUSIK`. Dipilih di admin → Foto &
    musik; disimpan di `music_path` sebagai `/assets/musik/<nama>.mp3` (tanpa SQL baru). Kosong =
    tanpa suara. Demo otomatis memakai musik templatenya. Musik berhenti saat tamu pindah aplikasi.
    **Harus RIANG**: versi pertama menurut pemilik "sedih kaya orang meninggal" → disusun ulang:
    tempo 104+, nada mayor / pentatonis cerah, ada irama (tepuk tangan, rebana, kendang, tasa),
    gema pendek. JANGAN kembali ke tempo pelan, nada minor, ney/shakuhachi, atau gema panjang.
  - **Amplop digital = kartu ATM** (2 Jan 2027): tiap rekening tampil sebagai kartu bermotif kain/
    hiasan template (token `--atm`, `--atm-teks`, `--atm-aksen`, `--atm-tombol`; bentuk bersama
    `.gift--rekening` di undangan.css). QRIS kartu terpisah (`.gift--qris`): ketuk untuk memperbesar,
    tombol "Simpan gambar" untuk diunggah di aplikasi bank. Template baru → isi token `--atm*`.
  - **Acara contoh demo** mengikuti adat/agama (`demoEvents()` di demo-data.js): Bali = pawiwahan,
    Batak = pemberkatan nikah & pesta unjuk. Jangan kembali ke akad nikah/masjid di keduanya.
  - **Menu bawah DIMATIKAN** (7 Nov 2026, permintaan pemilik): `config.js → MENU_BAWAH: false`
    → html diberi kelas `tanpa-menu` (jarak bawah bagian dikecilkan, tombol musik turun).
    Ganti `true` untuk menampilkannya lagi.
  - **Menu bawah** `#navigasi` (Awal, Mempelai, Acara, Galeri, Hadiah, Ucapan): tombol
    bagian yang tersembunyi dihapus otomatis; bagian yang sedang dilihat diberi warna.
  - `?t=<nama>` hanya berlaku di demo & pratinjau. Katalog: beranda `/` + `?u=demo&t=`.
  - Template baru: tambah entri di TEMPLATES + buat file template-<nama>.css.
- **Worker Cloudflare** (`worker/index.js`, 2 Jan 2027), hanya dijalankan untuk `/undangan/`
  (`run_worker_first` di wrangler.jsonc), memakai config.js yang sama:
  - **Pratinjau link WhatsApp**: untuk "pengintip" link (daftar `PENGINTIP`, dikenali dari
    user-agent) diisi judul = nama mempelai, isi = nama tamu + tanggal, gambar = foto sampul JPG
    1200×630 `<nama-foto>-bagikan.jpg` (dibuat `gambar.shareImage` saat upload foto sampul; foto
    lama tanpa JPG → WebP aslinya; tanpa foto → `promosi/pratinjau-undangan.jpg`). Draft, link
    salah, atau database mati → pratinjau umum dari index.html. Teks: `config.js → PRATINJAU_LINK`.
    Tamu biasa tidak menunggu database di Worker. Batas gratis Workers: 100.000 kunjungan
    `/undangan/` per hari.
  - **Penjaga database**: cron harian 03.17 UTC memanggil `get_invitation` supaya Supabase gratis
    tidak dijeda. Gagal → tercatat di dashboard Cloudflare → web → Logs. Tidak bisa membangunkan
    project yang sudah terlanjur dijeda (harus Resume manual).
  - **Cadangan data harian** (`worker/cadangan.js`, 2 Jan 2027): jadwal yang sama menyalin semua
    undangan, acara, daftar foto, rekening & RSVP (BUKAN file foto) ke Cloudflare KV `CADANGAN`.
    Disimpan 35 hari, salinan tanggal 1 selama 400 hari. Dilihat/diunduh/dipulihkan di panel admin
    `#/cadangan` (halaman-cadangan.js) lewat `/api/cadangan`, wajib login admin.
    Kunci dibuat Worker saat admin menekan "Aktifkan", hanya ada di KV; database menyimpan hash-nya
    (SQL 09). Memulihkan hanya MENAMBAH yang hilang (`on conflict do nothing`), tidak menimpa.
    JANGAN menyimpan cadangan di repo GitHub: repo public, isinya nomor rekening & nama tamu.
    Tabel baru → tambahkan juga di `ambil_cadangan` & `pulihkan_cadangan`.
  - Tes lokal: `npx wrangler dev` (`jalankan-lokal.bat` tidak menjalankan Worker).
- **Pratinjau draft**: `/undangan/?u=<slug>&pratinjau=1[&t=<nama>]` — api.js
  membaca tabel langsung memakai sesi admin di localStorage (`undangan-admin-sesi`,
  diperpanjang otomatis); RSVP tidak dikirim. Tombol "Pratinjau" di panel admin.

### Struktur
```
supabase/01_tabel.sql          tabel
supabase/02_keamanan.sql       RLS, trigger penjaga kolom, hak akses
supabase/03_fungsi_publik.sql  get_invitation, submit_rsvp (+ anti-spam)
supabase/04_storage.sql        bucket "undangan-media" + aturan upload
supabase/05_contoh_data.sql    (opsional) undangan contoh slug "contoh"
supabase/06_cerita_foto_penutup.sql  tambahan: kolom love_story + closing_photo_path,
                               get_invitation diperbarui (01 & 03 juga sudah memuatnya)
supabase/07_nama_panggilan.sql tambahan: kolom groom_nickname + bride_nickname,
                               get_invitation diperbarui (01 & 03 juga sudah memuatnya)
supabase/08_foto_mempelai.sql  tambahan: kolom groom_photo_path + bride_photo_path,
                               get_invitation diperbarui (01 & 03 juga sudah memuatnya)
supabase/09_cadangan.sql       tambahan: kunci, ambil & pulihkan cadangan data (hanya admin/Worker)
alat/gambar-pasangan.js        pembuat ilustrasi pasangan demo (web/assets/demo/*.svg)
alat/gambar-hiasan.js          pembuat hiasan timbul 6 template terbaru + rustic, taman, islami, jawa, minang, pantai, bali, batak dan pembaruan 4 template terakhir (WebP & SVG)
alat/foto-contoh-template.js   pembuat gambar katalog template
alat/konten-otomatis.js        kalender, gambar IG, video TikTok & keterangan dari promosi/bank-konten.js
alat/buat-musik.py             penyusun 15 musik bawaan (Python + numpy, scipy, ffmpeg)
worker/index.js                program Cloudflare: pratinjau link WhatsApp + penjaga database
worker/cadangan.js             cadangan data harian + /api/cadangan
worker/pengaturan.js           penyambung config.js ke Worker
web/undangan/index.html        halaman tamu
web/assets/js/config.js        ★ semua pengaturan
web/assets/js/api.js           penghubung Supabase
web/assets/js/undangan.js      render halaman (pakai textContent, anti-XSS)
web/assets/js/demo-data.js     data contoh
web/assets/css/undangan.css    tampilan dasar + template klasik
web/assets/css/template-*.css  template rustic, islami, jawa, modern, taman, keraton, minang, pantai,
                               bali, megamendung, batak, langit, deco, sakura
web/index.html                 beranda = halaman jualan (hero, fitur, template, paket, cara pesan, FAQ)
web/assets/css/beranda.css     tampilan beranda (nila + emas)
web/assets/js/beranda.js       isi beranda dari config.js (TEMPLATES + BERANDA)
web/favicon.svg                ikon Bebarengan (kawung emas di atas nila)
web/admin/index.html           panel admin (/admin/), mobile-first
web/assets/css/admin.css       tampilan panel admin
web/assets/js/admin/           kode panel admin, tanpa library:
  ui.js        pembantu tampilan (el, toast, dialog, zona waktu)
  auth.js      login Supabase Auth via fetch, sesi di localStorage, refresh otomatis
  db.js        REST + Storage dengan token login (RLS tetap berlaku)
  gambar.js    kompres foto → WebP di browser
  halaman-*.js login, daftar, baru, edit, cadangan
  tab-*.js     isi tab edit: data, acara, media, amplop, rsvp, bagikan
  app.js       router hash: #/  #/baru  #/cadangan  #/u/<id>/<tab>
web/_headers                   header keamanan (CSP, dll.); /admin/* noindex + no-store
wrangler.jsonc                 pengaturan Cloudflare Workers (folder "web")
jalankan-lokal.bat             tes lokal di Windows (klik dua kali)
```

---

## 5. Aturan keamanan (WAJIB)

1. **Kunci `service_role`/secret Supabase TIDAK PERNAH masuk ke kode atau GitHub.**
   Di website hanya kunci publishable/anon.
2. RLS harus aktif di semua tabel. Tabel baru → langsung RLS + policy.
3. Tamu (anon) tidak boleh menyentuh tabel; hanya lewat `get_invitation` dan
   `submit_rsvp`.
4. Pelanggan tidak boleh mengubah `slug`, `status`, `owner_id`, atau `role`
   (dijaga trigger). Admin hanya bisa diangkat lewat SQL Editor.
5. Semua teks dari database ditampilkan dengan `textContent`, bukan `innerHTML`.
6. File di storage memakai pola `<id-undangan>/<nama-file>`, maksimal 5 MB,
   hanya JPG/PNG/WebP/MP3.
7. Pendaftaran akun bebas di Supabase **dimatikan**; akun pelanggan dibuat admin.

---

## 6. Status (terakhir diperbarui: 2 Jan 2027)

**Selesai**
- [x] Skema database + keamanan; diuji 45 skenario akses di Postgres lokal (semua lulus)
- [x] Database terpasang di Supabase milik pemilik (cek: 6 tabel RLS, 13 fungsi,
      12 policy tabel, 4 policy storage, 1 bucket, 1 trigger — semua lengkap)
- [x] Akun admin dibuat & role `admin` diset; pendaftaran bebas dimatikan
- [x] Halaman undangan tamu + mode demo; diuji 23 skenario di layar HP (Playwright,
      Supabase disimulasikan) — semua lulus
- [x] Kode di GitHub: Rvaldi21/Digital-invitation- (public)
- [x] `config.js` tersambung ke Supabase (kunci publishable); dites: `get_invitation`
      menjawab, baca tabel langsung oleh anon ditolak (401)
- [x] **Panel admin** `/admin/`: login, daftar + cari, buat undangan (slug otomatis),
      tab Data / Acara (jam dalam zona config) / Foto & musik (kompres WebP otomatis,
      urutkan galeri) / Amplop (rekening + QRIS) / RSVP (rekap, saring, sembunyikan,
      hapus) / Bagikan (link per tamu + pesan WA dari `ADMIN.SHARE_MESSAGE`),
      terbitkan/draft, hapus undangan (wajib ketik slug; file storage ikut dihapus).
      Diuji 63 skenario di layar HP 390px (Playwright + Chrome, Supabase tiruan) —
      semua lulus. Login dengan akun admin asli berhasil (26 Okt 2026).
      Password admin pernah lupa → direset lewat SQL Editor (`extensions.crypt`).
      Catatan lokal: browser bisa memakai config.js lama dari cache → Ctrl+F5.

- [x] **ONLINE: https://web.lawangsari.workers.dev** (sejak 2 Jan 2027; sebelumnya
      ayo.njagong.workers.dev, sudah mati) — Cloudflare Workers,
      project **`web`** (= `name` di wrangler.jsonc) + subdomain akun **`lawangsari`**
      (dipakai bersama Worker lain milik pemilik, `ninjasagakamui-web`: jangan diubah sembarangan). Terhubung ke GitHub: setiap push ke `main` otomatis terbit.
      Saklar "Production" di Settings → Domains & Routes → Worker URL harus MENYALA.
      Dicek: semua halaman 200, `_headers`/`wrangler.jsonc` tidak bisa diakses (404),
      CSP & header keamanan aktif, `/admin/` noindex + no-store, demo & login admin
      jalan di Chrome HP tanpa error CSP.
- [x] **5 template** (klasik, rustic, islami, jawa, modern) + pilihan template di tab
      Data panel admin + katalog di beranda + **pratinjau draft** + favicon (27 Okt 2026).
      Diuji 29 skenario di layar HP 390px (tiap template: tampil, teks khusus,
      tidak melebar, tanpa error) — semua lulus.

- [x] **Undangan per layar + animasi + menu bawah + template ke-6 "Taman bunga"**
      (28 Okt 2026). Diuji 73 skenario (tiap template: tiap bagian ≥ 1 layar, lebar
      pas HP, menu bawah lompat & aktif, semua isi tampil setelah digulir; laptop;
      mode kurangi gerakan) + semua tes lama — lulus.
- [x] **Beranda = halaman jualan** (27 Okt 2026): hero, 8 fitur, 5 contoh template,
      3 paket (Hemat Rp49rb, Lengkap Rp89rb, Eksklusif Rp149rb — harga usulan, bisa
      diubah), cara pesan, FAQ, tombol pesan (kini DM IG/TikTok). Semua isi di `config.js` → `BERANDA`.

- [x] **Love story, foto penutup, promosi Njagong** (28 Okt 2026).
      - Kolom `invitations.love_story` (jsonb array `{date,title,story}`, maks 8) &
        `closing_photo_path`. Admin: tab **Cerita** (tab-cerita.js) + kartu "Foto penutup"
        di tab Foto & musik. Kolom belum ada → panel menampilkan petunjuk menjalankan SQL 06.
      - Undangan: layar "Kisah kami" (`#story-section`, garis waktu, setelah Acara),
        tombol "Cerita" di menu bawah, foto mempelai di layar penutup (`#closing-photo`).
      - Promosi di bawah layar penutup: `config.js → PROMO` (teks, ajakan);
        IG/TikTok diambil dari `BERANDA`. `PROMO.TAMPIL: false` untuk mematikan.
      - Diuji 25 skenario baru (admin + undangan + XSS di judul cerita) — lulus.

- [x] **Template ke-7 "Keraton (Jawa mewah)"** (3 Nov 2026): hitam & emas, foto sampul
      penuh. Diuji di layar HP 390px (dengan & tanpa foto sampul: tiap bagian ≥ 1 layar,
      semua isi tampil setelah digulir, tidak melebar, menu bawah di dalam layar, tanpa
      error), laptop, mode kurangi gerakan, template klasik tidak berubah, beranda
      menampilkan 7 template — lulus. Belum dicek dengan foto prewedding asli.

- [x] **Nama panggilan mempelai** (3 Nov 2026): kolom `groom_nickname`/`bride_nickname`
      (maks 40 huruf, boleh kosong). Dipakai di sampul, layar pembuka, penutup, judul
      halaman, monogram, link otomatis (halaman Undangan baru) & pesan WA tab Bagikan;
      kosong → nama depan. Layar Mempelai tetap nama lengkap. Kolom belum ada → isian
      disembunyikan + petunjuk SQL 07 (undangan baru tetap bisa dibuat). SQL diuji di
      Postgres lokal (database lama + 07 dua kali, dan database baru); 27 skenario
      admin + undangan (Supabase tiruan, layar HP, XSS) — lulus.

- [x] **Panel admin versi PC** (5 Nov 2026, keluhan pemilik: di PC tab terpotong & samping
      kosong). Mulai lebar 60rem (±960px): konten sampai 76rem, halaman edit 2 kolom
      (`.edit__side` kiri: judul, status, menu tab tegak & menempel; `.edit__main` kanan),
      pilihan template berjajar (grid), daftar undangan 2–3 kolom. Di HP `.edit__side`
      = `display: contents` → tetap satu tumpukan, tab tetap menempel di atas. Dicek di
      1366px & 375px (data tiruan).

- [x] **SQL 08 sudah dijalankan di Supabase pemilik** (30 Des 2026, menurut pemilik: Success).
- [x] **SQL 06 & 07 sudah dijalankan di Supabase pemilik** (30 Des 2026). Dicek lewat
      SQL Editor: 4 kolom baru ada, `get_invitation` sudah versi terbaru.

- [x] **Pembaruan UI/UX 5 hal** (30 Des 2026; rincian di bagian 4). Diuji 281 skenario undangan
      (7 template × HP 390 & 360, PC 1366, biasa & kurangi gerakan, tanpa foto, foto rusak,
      XSS, kalender & .ics) + 11 skenario admin (Supabase tiruan) + SQL 08 di Postgres lokal
      (database lama & baru) — lulus. Belum dicek dengan foto asli & di HP sungguhan.

- [x] **UI/UX panel admin & beranda, susunan template** (30 Des 2026).
      - Daftar undangan: gambar template, "45 hari lagi", saring status, acara terdekat di atas.
      - Halaman edit: kartu Kelengkapan (8 bagian, tautan ke yang kosong) + titik emas di tab,
        dihitung ulang lewat event `admin:data-berubah` (dikirim db.js); tab aktif digulir ke
        tengah di HP; bilah Simpan menempel di tab Data; konfirmasi bila menerbitkan tanpa acara.
      - Isian belum disimpan: `ui.jaga/berubah/tersimpan(form)` → pindah tab/keluar ditanya dulu.
        Form baru di panel admin WAJIB memakai ini.
      - Bagikan: tanda "Terkirim" per tamu (localStorage, hanya di browser itu), salin semua link.
      - Beranda: "Coba tulis nama tamu" → nama muncul di amplop & di undangan contoh (template
        taman); daftar 10 fitur tanpa kotak; katalog 4 kolom + kartu tanya DM.
      - Diuji 281 skenario undangan + 11 + 34 skenario admin & beranda (Supabase tiruan) — lulus.
        Belum dicek dengan akun & foto asli.

- [x] **Sampul klasik baru + template ke-8 Adat Minang & ke-9 Pantai senja** (30 Des 2026).
      Diuji 355 skenario undangan (9 template) + 11 + 34 skenario admin & beranda — lulus.
      Belum dicek dengan foto asli & di HP sungguhan; istilah Minang ("Baralek Gadang",
      "Tarimo kasih") sebaiknya dicek orang Minang.

- [x] **Gambar timbul di sampul Rustic, Islami, Adat Jawa, Taman, Keraton** (30 Des 2026).
      Nama & hiasan sampul mengecil di layar pendek; pemandangan Taman di PC kini selebar layar.
      Diuji 355 skenario undangan + 11 + 34 skenario admin & beranda — lulus. Belum dicek
      dengan foto asli & di HP sungguhan.

- [x] **Kala lili timbul di sampul Modern** (31 Des 2026). Lili & nama mengecil di HP kecil
      supaya wajah tidak tertutup; nama "Njagong" di layar penutup Modern kini terbaca (dulu
      hitam di atas hitam). Diuji 355 + 11 + 34 skenario — lulus. Belum dicek dengan foto asli
      & di HP sungguhan.

- [x] **6 template baru: Bali, Mega mendung, Batak, Langit malam, Art deco, Sakura** → total 15
      (31 Des 2026). Diuji 577 skenario undangan + 11 + 34 skenario admin & beranda — lulus.
      Belum dicek dengan foto asli & di HP sungguhan. Istilah adat ("Pesta Unjuk", "Mauliate
      godang", salam Bali) & bentuk hiasannya sebaiknya dicek orang Batak dan Bali.

- [x] **Rustic (meja kayu) & Taman (gapura mawar) diperbarui** (31 Des 2026). Diuji ulang semua
      skenario undangan (15 template), 11 + 34 skenario admin & beranda — lulus. Belum dicek
      dengan foto asli & di HP sungguhan.

- [x] **15 musik bawaan + pilihan musik di panel admin** (31 Des 2026). Diuji 73 skenario musik,
      577 skenario undangan + 11 + 34 skenario admin & beranda — lulus. Nada & volume diperiksa
      lewat pengukuran. Versi pertama terlalu sedih menurut pemilik → disusun ulang jadi riang di hari
      yang sama; versi riang belum dinilai pemilik.

- [x] **Pratinjau link WhatsApp + penjaga database** (2 Jan 2027). Diuji 20 skenario Worker
      (wrangler dev + Supabase tiruan: nama aneh, draft, database mati/lambat, header keamanan),
      8 skenario upload foto sampul, 11 + 34 skenario admin & beranda — lulus. Belum dicek
      dengan mengirim link di WhatsApp sungguhan.

- [x] **Klasik, Modern & Keraton diperbarui** (2 Jan 2027). Diuji 577 skenario undangan + 11 + 34
      skenario admin & beranda + 73 musik — lulus. Belum dicek dengan foto asli & di HP sungguhan.

- [x] **Mega mendung, Langit malam, Art deco & Sakura diperbarui** (31 Des 2026). Diuji 577
      skenario undangan + 11 + 34 skenario admin & beranda — lulus. Belum dicek dengan foto asli
      & di HP sungguhan.

- [x] **Bali (meru & kain prada) & Batak (Rumah Bolon) diperbarui** (31 Des 2026). Diuji 577
      skenario undangan + 11 + 34 skenario admin & beranda — lulus. Belum dicek dengan foto asli
      & di HP sungguhan. Meru, tedung, ukiran gorga & cicak boraspati sebaiknya dicek orang
      Bali dan Batak.

- [x] **Minang & Pantai diperbarui, Islami diubah jadi suasana akad nikah** (31 Des 2026). Diuji
      577 skenario undangan + 11 + 34 skenario admin & beranda — lulus. Belum dicek dengan foto
      asli & di HP sungguhan. Hiasan pelaminan & marawa sebaiknya dicek orang Minang.

- [x] **Islami (mihrab & keramik) & Adat Jawa (panggung wayang) diperbarui** (31 Des 2026). Diuji
      577 skenario undangan + 11 + 34 skenario admin & beranda — lulus. Belum dicek dengan foto
      asli & di HP sungguhan.

- [x] **20 konten Januari 2027 terjadwal** (2 Jan 2027): 12 Instagram (5–31 Jan) & 8 TikTok (6–30 Jan), 19.00 WIB;
      khusus Instagram 31 Jan 18.00 WIB karena batas 29 hari. Dicek di kalender kedua akun. Hasil terbitnya belum dicek.

- [x] **Nama usaha diganti jadi Bebarengan** (2 Jan 2027) di situs, panel admin, pesan, file kalender, gambar profil, dan
      20 konten Januari. Postingan pertama di IG & TikTok masih bertuliskan Lawangsari.

- [x] **Nama usaha diganti jadi Lawangsari** (2 Jan 2027) di semua halaman, pesan WhatsApp, file
      kalender & gambar profil; logo kawung tetap. Semua tes lama lulus.

- [x] **Cadangan data harian aktif** (2 Jan 2027): SQL 09 sudah dijalankan & tombol "Aktifkan" sudah
      ditekan pemilik. Diuji 46 skenario (Postgres, Worker & browser lokal). Jadwal otomatis dan
      pemulihan di situs asli belum pernah dicek.

- [x] **Kartu rekening bermotif + simpan QRIS + acara contoh Bali & Batak** (2 Jan 2027). Diuji 165
      skenario amplop (layar 320px, nomor & nama panjang, salin, unduh, unduhan gagal) + semua tes
      lama — lulus. Belum dicek dengan QRIS asli & di HP sungguhan.

- [x] **Tombol WhatsApp diganti DM Instagram/TikTok** (2 Jan 2027, permintaan pemilik). Diuji 57 skenario
      kotak pesan (HP 320 & 390, PC) + semua tes undangan & admin — lulus. TikTok hanya bisa dibuka ke
      profil (tidak ada link langsung ke DM). Belum dicek di aplikasi IG/TikTok HP sungguhan.

**Belum / sedang dikerjakan**
- [x] IG & TikTok terpasang di situs; foto profil, 3 postingan IG & 1 video TikTok pertama (2 Jan 2027).
- [ ] Pemilik membuat undangan pertama (pernikahannya sendiri) lewat panel admin.

**Berikutnya**
1. Tes panel admin & undangan asli dari HP lewat alamat online.
2. Pemilik menilai 15 template (terutama Taman & tampilan per layar) dari HP; sesuaikan warna/huruf sesuai selera.
3. Pemilik meninjau harga & isi paket di beranda.
4. Opsi 2 (pelanggan login & edit sendiri) — dibahas 26 Okt 2026, ditunda sampai
   ada pelanggan. Perlu: tampilan khusus pelanggan di panel (sekarang non-admin
   ditolak di app.js), isian "email pemilik" untuk `owner_id`, cara buat akun pelanggan.

---

## 7. Cara tes lokal

- Windows: klik dua kali `jalankan-lokal.bat`, atau di folder `web` jalankan
  `python -m http.server 8000`, lalu buka http://localhost:8000/undangan/?u=demo&to=Aldi
- Jangan membuka file HTML dengan klik dua kali (path `/assets/...` butuh server).
