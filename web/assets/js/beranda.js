// =====================================================================
// beranda.js — ISI HALAMAN BERANDA (halaman jualan)
// Semua isinya diambil dari config.js:
//   TEMPLATES          → daftar contoh template
//   BERANDA.PAKET      → kartu paket & harga
//   BERANDA.FAQ        → tanya jawab
//   BERANDA.INSTAGRAM / TIKTOK → tombol pesan lewat DM
// Jadi untuk mengubah harga/isi paket, cukup edit config.js.
// =====================================================================

(function () {
  const cfg = window.APP_CONFIG;
  const B = cfg.BERANDA;

  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
  const ikon = (nama, cls) => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('aria-hidden', 'true');
    if (cls) svg.setAttribute('class', cls);
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', `#ikon-${nama}`);
    svg.append(use);
    return svg;
  };
  const rupiah = (n) => 'Rp' + Number(n).toLocaleString('id-ID');
  const ribu = (n) => (n % 1000 === 0 ? `Rp${n / 1000} ribu` : rupiah(n));

  // Tempat memesan; akun yang kosong di config.js tidak ditampilkan
  const TUJUAN = [
    B.INSTAGRAM && { nama: 'Instagram', akun: B.INSTAGRAM, href: `https://ig.me/m/${encodeURIComponent(B.INSTAGRAM)}` },
    // TikTok tidak punya link langsung ke DM → buka profil, lalu tekan "Pesan"
    B.TIKTOK && { nama: 'TikTok', akun: B.TIKTOK, href: `https://www.tiktok.com/@${encodeURIComponent(B.TIKTOK)}` },
  ].filter(Boolean);
  const pesanPaket = (nama) => B.PESAN.replace('{paket}', nama);

  // ---------- Contoh template ----------
  const katalog = document.getElementById('katalog');
  for (const [key, tpl] of Object.entries(cfg.TEMPLATES)) {
    const link = el('a', 'katalog__item');
    link.href = `/undangan/?u=demo&t=${encodeURIComponent(key)}&to=${encodeURIComponent('Tamu Undangan')}`;

    const img = el('img', 'katalog__img');
    img.src = `/assets/contoh-template/${key}.jpg`;
    img.alt = `Contoh template ${tpl.label}`;
    img.loading = 'lazy';
    img.width = 390;
    img.height = 844;
    img.style.background = tpl.color;   // warna template selama gambar dimuat

    const text = el('span', 'katalog__teks');
    text.append(el('strong', null, tpl.label), el('small', null, tpl.description), el('span', 'katalog__coba', 'Buka contoh'));
    link.append(img, text);

    const li = el('li');
    li.append(link);
    katalog.append(li);
  }

  // Kartu terakhir: bantuan memilih lewat DM (hanya bila akun sudah diisi)
  if (TUJUAN.length) {
    const bantu = el('a', 'katalog__item katalog__bantu js-pesan');
    bantu.href = '#paket';
    bantu.dataset.pesan = 'umum';
    bantu.append(ikon('chat'), el('strong', null, 'Masih bingung memilih?'),
      el('small', null, 'Ceritakan konsep acara kalian, kami bantu carikan yang pas.'),
      el('span', 'katalog__coba', 'Tanya lewat DM'));
    const li = el('li');
    li.append(bantu);
    katalog.append(li);
  }

  // Nama yang ditulis di bagian pembuka langsung muncul di amplop
  const namaTamu = document.getElementById('coba-nama');
  const suratNama = document.getElementById('surat-nama');
  const tulisNama = () => { suratNama.textContent = namaTamu.value.trim() || namaTamu.placeholder; };
  namaTamu.addEventListener('input', tulisNama);
  tulisNama();
  // Kosong → pakai contoh nama supaya undangan tetap menyapa seseorang
  namaTamu.form.addEventListener('submit', () => { if (!namaTamu.value.trim()) namaTamu.value = namaTamu.placeholder; });

  const jumlahTemplate = Object.keys(cfg.TEMPLATES).length;
  document.getElementById('jumlah-template').textContent = jumlahTemplate;

  // ---------- Paket ----------
  const daftar = document.getElementById('daftar-paket');
  for (const p of B.PAKET) {
    const kartu = el('article', 'paket__kartu' + (p.populer ? ' paket__kartu--populer' : ''));
    if (p.populer) kartu.append(el('p', 'paket__pita', 'Paling laris'));

    kartu.append(el('h3', 'paket__nama', p.nama));
    if (p.catatan) kartu.append(el('p', 'paket__catatan', p.catatan));

    const harga = el('p', 'paket__harga');
    if (p.coret > p.harga) harga.append(el('s', 'paket__coret', rupiah(p.coret)));
    harga.append(el('strong', null, rupiah(p.harga)));
    kartu.append(harga);

    const ul = el('ul', 'paket__fitur');
    for (const f of p.fitur) {
      const li = el('li');
      li.append(ikon('centang'), el('span', null, f.replace('{jumlah}', jumlahTemplate)));
      ul.append(li);
    }
    kartu.append(ul);

    const tombol = el('a', 'tombol ' + (p.populer ? 'tombol--emas' : 'tombol--nila'), `Pesan paket ${p.nama}`);
    tombol.classList.add('js-pesan');
    tombol.dataset.pesan = pesanPaket(p.nama);
    kartu.append(tombol);

    daftar.append(kartu);
  }

  // "Mulai Rp.. ribu" di bagian atas = harga paket termurah
  const termurah = Math.min(...B.PAKET.map((p) => p.harga));
  if (isFinite(termurah)) document.getElementById('harga-mulai').textContent = ribu(termurah);

  // ---------- Tanya jawab ----------
  const faq = document.getElementById('faq');
  for (const { tanya, jawab } of B.FAQ) {
    const d = el('details', 'faq__item');
    d.append(el('summary', null, tanya), el('p', null, jawab));
    faq.append(d);
  }

  // ---------- Kotak pesan (DM Instagram / TikTok) ----------
  const kotak = document.getElementById('kotak-pesan');
  const isiPesan = document.getElementById('isi-pesan');
  const kabar = document.getElementById('pesan-kabar');
  const KABAR_AWAL = 'Pesan ini tersalin saat Anda memilih. Tinggal tempel di chat.';

  const salinPesan = async () => {
    try {
      await navigator.clipboard.writeText(isiPesan.value);
    } catch {
      isiPesan.select();   // browser lama: salin lewat teks yang dipilih
      if (!document.execCommand('copy')) {
        kabar.textContent = 'Belum tersalin. Tekan lama teks di atas untuk menyalin.';
        return;
      }
    }
    kabar.textContent = 'Pesan tersalin. Tempel di chat, lalu kirim.';
  };

  TUJUAN.forEach((t, i) => {
    const a = el('a', 'tombol ' + (i ? 'tombol--tepi' : 'tombol--nila'));
    a.href = t.href;
    a.target = '_blank';
    a.rel = 'noopener';
    a.append(el('span', null, t.nama), el('small', null, '@' + t.akun));
    a.addEventListener('click', salinPesan);
    document.getElementById('pesan-tujuan').append(a);
  });

  for (const a of document.querySelectorAll('.js-pesan')) {
    if (!TUJUAN.length) {
      if (a.dataset.pesan === 'umum') a.hidden = true;
      else a.href = '#paket';
      continue;
    }
    a.href = TUJUAN[0].href;   // cadangan bila kotak pesan tidak didukung browser
    a.addEventListener('click', (e) => {
      if (!kotak.showModal) return;
      e.preventDefault();
      isiPesan.value = a.dataset.pesan === 'umum' ? B.PESAN_UMUM : a.dataset.pesan;
      kabar.textContent = KABAR_AWAL;
      kotak.showModal();
    });
  }
  document.getElementById('pesan-melayang').hidden = !TUJUAN.length;
  document.getElementById('pesan-tutup').addEventListener('click', () => kotak.close());
  kotak.addEventListener('click', (e) => { if (e.target === kotak) kotak.close(); });   // ketuk di luar kotak

  // ---------- Kaki halaman ----------
  const sosmed = document.getElementById('sosmed');
  const akun = [
    ['Instagram', B.INSTAGRAM, (u) => `https://instagram.com/${u}`],
    ['TikTok', B.TIKTOK, (u) => `https://www.tiktok.com/@${u}`],
  ];
  for (const [nama, user, url] of akun) {
    if (!user) continue;
    const a = el('a', null, `${nama} @${user}`);
    a.href = url(encodeURIComponent(user));
    a.target = '_blank';
    a.rel = 'noopener';
    sosmed.append(a);
  }
  document.getElementById('tahun').textContent = new Date().getFullYear();
})();
