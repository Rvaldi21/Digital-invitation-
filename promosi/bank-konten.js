// =====================================================================
// bank-konten.js — SEMUA IDE KONTEN INSTAGRAM & TIKTOK BEBARENGAN
// Dipakai oleh alat/konten-otomatis.js untuk menyusun kalender, gambar,
// video, dan keterangan. Ubah teks di sini, lalu jalankan alatnya lagi.
//
// JANGAN menulis nomor WhatsApp di sini (permintaan pemilik).
// JANGAN menulis klaim yang belum benar (jumlah pelanggan, "terlaris").
// =====================================================================

module.exports = {
  // ---------- JADWAL MINGGUAN (jam WIB) ----------
  // hari: 1 = Senin … 7 = Minggu. isi: nama daftar di bawah.
  JADWAL: [
    { hari: 2, jam: '19:00', ke: 'instagram', isi: 'DESAIN' },
    { hari: 3, jam: '19:00', ke: 'tiktok', isi: 'VIDEO' },
    { hari: 4, jam: '19:00', ke: 'instagram', isi: 'TIPS' },
    { hari: 6, jam: '19:00', ke: 'tiktok', isi: 'VIDEO' },
    { hari: 7, jam: '19:00', ke: 'instagram', isi: 'PILIH' },
  ],
  // Minggu pertama kalender (Senin). Isi tiap minggu dihitung dari sini,
  // jadi bulan berikutnya otomatis mendapat ide berikutnya.
  MULAI: '2027-01-04',

  // Akun Instagram yang ditulis di layar akhir video (tanpa @)
  AKUN_INSTAGRAM: 'bebarengan.undang',
  AJAKAN: 'Coba contohnya lewat link di profil, atau tanya lewat DM.',
  AJAKAN_TIKTOK: 'Coba contohnya di Instagram @bebarengan.undang.',
  TAGAR: '#undangandigital #undanganonline #undanganpernikahan',

  // ---------- SATU DESAIN (gambar geser) ----------
  // t = nama template di config.js
  DESAIN: [
    { t: 'jawa', judul: 'Undangan seperti layar wayang', teks: 'Lampu blencong menyala, dua gunungan berdiri di depan kelir. Foto kalian dibingkai kayon, kartu rekeningnya bermotif batik parang.', tagar: '#pernikahanadatjawa' },
    { t: 'minang', judul: 'Baralek dengan rumah gadang', teks: 'Rumah gadang di kaki gunung saat senja, marawa di kiri dan kanan, songket emas di bagian penutup.', tagar: '#pernikahanadatminang' },
    { t: 'bali', judul: 'Pawiwahan di balik candi bentar', teks: 'Gerbangnya bergeser saat undangan dibuka. Ada meru, penjor, kamboja, dan kain prada.', tagar: '#pernikahanadatbali' },
    { t: 'islami', judul: 'Tenang seperti hari akad', teks: 'Mihrab emas, keramik gading, dan mawar putih. Ayat QS Ar-Rum: 21 tampil di layarnya sendiri.', tagar: '#pernikahanislami' },
    { t: 'keraton', judul: 'Hitam dan emas untuk malam resepsi', teks: 'Foto kalian memenuhi sampul di bawah gapura ukir dan roncean melati.', tagar: '#pernikahanadatjawa' },
    { t: 'batak', judul: 'Pesta unjuk di tepi Danau Toba', teks: 'Rumah Bolon, kain ulos berumbai, dan ukiran gorga.', tagar: '#pernikahanadatbatak' },
    { t: 'taman', judul: 'Lorong mawar untuk pesta kebun', teks: 'Undangannya berbentuk amplop. Saat dibuka, surat berisi foto kalian naik dan kelopak berjatuhan.', tagar: '#gardenparty' },
    { t: 'megamendung', judul: 'Awan Cirebon yang terbuka', teks: 'Awan mega mendung menyibak saat undangan dibuka, ditemani sepasang burung paksi.', tagar: '#megamendung' },
    { t: 'modern', judul: 'Hitam, putih, selesai', teks: 'Foto hitam putih, relief kala lili, dan huruf besar. Untuk kalian yang tidak suka ramai.', tagar: '#minimalistwedding' },
    { t: 'pantai', judul: 'Menikah saat matahari terbenam', teks: 'Ombaknya bergerak, perahu pinisi berlayar di ufuk.', tagar: '#beachwedding' },
    { t: 'langit', judul: 'Foto kalian di dalam purnama', teks: 'Cincin emas fase bulan mengelilingi foto, lautan awan bergerak di bawahnya.', tagar: '#weddinginspiration' },
    { t: 'rustic', judul: 'Amplop di atas meja kayu', teks: 'Kertas sobek, segel lilin, dan foto yang dijepit di tali.', tagar: '#rusticwedding' },
    { t: 'deco', judul: 'Pesta gaya 1920-an', teks: 'Sepasang pintu lift bergeser membuka undangan. Warnanya plum dan emas mawar.', tagar: '#artdeco' },
    { t: 'sakura', judul: 'Dahan sakura dan Gunung Fuji', teks: 'Sepasang bangau di depan matahari merah, foto kalian di dalam kipas uchiwa.', tagar: '#sakura' },
    { t: 'klasik', judul: 'Kain kawung, warna nila', teks: 'Batik kawung emas timbul, foto kalian dalam medali di tengah kain.', tagar: '#batik' },
  ],

  // ---------- TIPS (gambar geser) ----------
  // langkah: [judul, teks, bagian undangan yang difoto, template]
  // bagian: sampul | pembuka | mempelai | hitung | acara | galeri | amplop | rsvp
  TIPS: [
    {
      judul: 'Kapan link undangan dikirim?', gambar: ['sampul', 'klasik'],
      langkah: [
        ['4 minggu sebelum', 'Kirim link ke semua tamu. Yang dari luar kota sempat mengatur cuti dan tiket.', 'sampul', 'keraton'],
        ['1 minggu sebelum', 'Ingatkan tamu yang belum mengisi konfirmasi kehadiran.', 'rsvp', 'taman'],
        ['Sehari sebelum', 'Kirim ulang link-nya supaya petunjuk lokasi mudah dicari.', 'acara', 'bali'],
      ],
      teks: 'Ini urutan yang kami sarankan. Simpan dulu, nanti tinggal diikuti.',
    },
    {
      judul: 'Siapkan ini sebelum pesan undangan', gambar: ['pembuka', 'taman'],
      langkah: [
        ['Nama', 'Nama lengkap, nama panggilan, dan nama orang tua kedua mempelai.', 'mempelai', 'jawa'],
        ['Acara', 'Tanggal, jam, nama gedung, dan titik lokasi di Google Maps.', 'acara', 'islami'],
        ['Foto', 'Satu foto tegak untuk sampul. Foto lain masuk galeri.', 'galeri', 'pantai'],
        ['Amplop digital', 'Nomor rekening atau gambar QRIS, kalau ingin memakainya.', 'amplop', 'megamendung'],
      ],
      teks: 'Kalau empat hal ini sudah siap, undangan biasanya jadi dalam 1–2 hari kerja.',
    },
    {
      judul: 'Perkirakan jumlah tamu tanpa menelepon satu per satu', gambar: ['rsvp', 'islami'],
      langkah: [
        ['Tamu mengisi sendiri', 'Hadir, tidak hadir, atau masih ragu. Jumlah orangnya juga ditulis.', 'rsvp', 'klasik'],
        ['Kalian dapat rekapnya', 'Berguna saat memesan katering dan mengatur kursi.', 'rsvp', 'deco'],
      ],
      teks: 'Konfirmasi kehadiran sudah termasuk di semua paket, mulai Rp49.000.',
    },
    {
      judul: 'Tamu jauh juga ingin memberi hadiah', gambar: ['amplop', 'keraton'],
      langkah: [
        ['Salin nomor rekening', 'Cukup satu ketukan, jadi tamu tidak salah ketik.', 'amplop', 'batak'],
        ['Motifnya ikut desain', 'Kartu rekening memakai kain atau hiasan dari desain yang kalian pilih.', 'amplop', 'jawa'],
      ],
      teks: 'Amplop digital ada di paket Lengkap dan Eksklusif. Boleh dipakai, boleh tidak.',
    },
    {
      judul: 'Menulis nama tamu supaya terasa disapa', gambar: ['sampul', 'rustic'],
      langkah: [
        ['Untuk keluarga', '“Bapak Budi & Keluarga”. Satu link cukup untuk satu rumah.', 'sampul', 'islami'],
        ['Untuk teman', 'Pakai nama panggilan sehari-hari, misalnya “Kak Dinda”.', 'sampul', 'taman'],
        ['Untuk grup', '“Teman-teman XII IPA 2”. Kirim sekali ke grupnya.', 'sampul', 'sakura'],
      ],
      teks: 'Setiap link bisa memakai nama yang berbeda, tanpa batas jumlah tamu.',
    },
    {
      judul: 'Memilih foto untuk sampul undangan', gambar: ['pembuka', 'langit'],
      langkah: [
        ['Pilih foto tegak', 'Undangan dibuka di HP, jadi foto tegak mengisi layar dengan pas.', 'pembuka', 'keraton'],
        ['Sisakan ruang', 'Jangan terlalu dekat. Beri jarak di atas kepala dan di samping.', 'pembuka', 'bali'],
        ['Cari yang terang', 'Wajah yang terang tetap jelas walau layar HP tamu redup.', 'pembuka', 'sakura'],
      ],
      teks: 'Belum punya foto prewedding? Undangan tetap bisa dibuat tanpa foto.',
    },
    {
      judul: 'Supaya tamu tidak nyasar', gambar: ['acara', 'minang'],
      langkah: [
        ['Pasang titik Maps', 'Cek titiknya sendiri dulu. Nama gedung yang sama bisa ada di dua kota.', 'acara', 'pantai'],
        ['Tulis patokan', 'Misalnya “seberang masjid” atau “masuk lewat gerbang timur”.', 'acara', 'klasik'],
        ['Pisahkan tiap acara', 'Akad dan resepsi beda tempat? Beri tombol lokasi masing-masing.', 'acara', 'islami'],
      ],
      teks: 'Tombol petunjuk lokasi sudah termasuk di semua paket.',
    },
    {
      judul: 'Cetak atau digital? Boleh dua-duanya', gambar: ['sampul', 'megamendung'],
      langkah: [
        ['Cetak secukupnya', 'Untuk sesepuh dan keluarga dekat yang ingin diantar langsung.', 'sampul', 'jawa'],
        ['Digital untuk sisanya', 'Teman, rekan kerja, dan saudara di luar kota menerima link.', 'sampul', 'modern'],
      ],
      teks: 'Kalian lebih suka menerima undangan cetak atau digital?',
    },
  ],

  // ---------- PILIH YANG MANA (gambar geser) ----------
  PILIH: [
    { a: 'taman', b: 'rustic', judul: 'Taman bunga atau rustic?', teks: 'Dua-duanya berbentuk amplop. Yang satu di lorong mawar, yang satu di atas meja kayu.' },
    { a: 'langit', b: 'deco', judul: 'Langit malam atau art deco?', teks: 'Untuk resepsi malam: bulan dan awan, atau pintu lift gaya 1920-an.' },
    { a: 'pantai', b: 'sakura', judul: 'Senja atau sakura?', teks: 'Ombak dan perahu pinisi, atau Gunung Fuji dengan sepasang bangau.' },
    { a: 'klasik', b: 'modern', judul: 'Batik atau hitam putih?', teks: 'Kain kawung warna nila, atau relief kala lili tanpa warna.' },
    { a: 'keraton', b: 'jawa', judul: 'Keraton atau wayang?', teks: 'Sama-sama Jawa. Yang satu hitam emas, yang satu panggung wayang.' },
    { a: 'megamendung', b: 'klasik', judul: 'Mega mendung atau kawung?', teks: 'Dua batik, dua suasana: awan Cirebon atau kawung warna nila.' },
    { a: 'islami', b: 'taman', judul: 'Mihrab atau gapura mawar?', teks: 'Gading dan emas yang tenang, atau taman yang penuh bunga.' },
  ],

  // ---------- VIDEO TIKTOK ----------
  // Direkam dari undangan contoh, memakai musik template itu sendiri.
  VIDEO: [
    { t: 'minang', judul: 'Undangan dengan rumah gadang', teks: 'Ada marawa, songket, dan hiasan pelaminan. Urang awak, mana suaranya?', tagar: '#minang' },
    { t: 'sakura', judul: 'Undangan di kaki Gunung Fuji', teks: 'Sepasang bangau, matahari merah, dan kelopak sakura.', tagar: '#sakura' },
    { t: 'jawa', judul: 'Undangan seperti nonton wayang', teks: 'Kelir, blencong, dan gunungan dalam satu undangan.', tagar: '#adatjawa' },
    { t: 'langit', judul: 'Foto kalian di dalam purnama', teks: 'Cocok untuk resepsi malam. Siapa yang mau dikirimi undangan ini?', tagar: '#weddinginspiration' },
    { t: 'batak', judul: 'Undangan di tepi Danau Toba', teks: 'Rumah Bolon, ulos, dan gorga. Horas!', tagar: '#batak' },
    { t: 'pantai', judul: 'Undangan yang ada ombaknya', teks: 'Ombaknya benar-benar bergerak.', tagar: '#beachwedding' },
    { t: 'rustic', judul: 'Amplop bersegel, tapi digital', teks: 'Tekan, amplopnya terbuka, suratnya naik.', tagar: '#rusticwedding' },
    { t: 'islami', judul: 'Undangan untuk hari akad', teks: 'Mihrab emas, mawar putih, dan QS Ar-Rum: 21.', tagar: '#pernikahanislami' },
    { t: 'keraton', judul: 'Undangan hitam emas', teks: 'Gapura ukir dan roncean melati di atas foto kalian.', tagar: '#adatjawa' },
    { t: 'bali', judul: 'Gerbang Bali yang terbuka', teks: 'Candi bentarnya bergeser saat undangan dibuka.', tagar: '#bali' },
    { t: 'deco', judul: 'Undangan dengan pintu lift', teks: 'Gaya 1920-an, warna plum dan emas mawar.', tagar: '#artdeco' },
    { t: 'taman', judul: 'Undangan di lorong mawar', teks: 'Kelopaknya berjatuhan waktu amplop dibuka.', tagar: '#gardenparty' },
    { t: 'megamendung', judul: 'Awan Cirebon jadi undangan', teks: 'Awannya menyibak, burung paksinya menyambut.', tagar: '#megamendung' },
    { t: 'modern', judul: 'Undangan hitam putih', teks: 'Foto, nama, tanggal. Tidak perlu lebih.', tagar: '#minimalistwedding' },
    { t: 'klasik', judul: 'Undangan dari kain batik', teks: 'Kawung emas timbul di atas warna nila.', tagar: '#batik' },
  ],
};
