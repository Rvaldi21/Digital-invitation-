// =====================================================================
// demo-data.js — DATA CONTOH untuk melihat tampilan tanpa database
// Dipakai saat link berisi ?u=demo atau saat config Supabase masih kosong.
// Bentuk datanya sama persis dengan hasil fungsi get_invitation.
// =====================================================================

(function () {
  // Acara dibuat otomatis ±45 hari dari hari ini supaya hitung mundur selalu jalan
  const d = new Date();
  d.setDate(d.getDate() + 45);
  const ymd = d.toISOString().slice(0, 10);

  // Ilustrasi pasangan (dibuat alat/gambar-pasangan.js) sesuai gaya template
  const GAYA = { jawa: 'jawa', keraton: 'jawa', islami: 'islami', minang: 'minang', bali: 'bali', batak: 'batak' };   // lainnya: umum
  window.demoPhotos = function (inv, template) {
    const f = (nama) => `/assets/demo/${GAYA[template] || 'umum'}-${nama}.svg`;
    inv.cover_photo_path = f('pasangan-1');
    inv.closing_photo_path = f('pasangan-2');
    inv.groom_photo_path = f('pria');
    inv.bride_photo_path = f('wanita');
    inv.music_path = `/assets/musik/${template}.mp3`;   // musik bawaan template (config.js → MUSIK)
    inv.photos = [f('pasangan-3'), f('pasangan-2'), f('buket'), '/assets/demo/cincin.svg', f('pasangan-1')]
      .map((storage_path) => ({ storage_path, caption: null }));
  };

  // Acara contoh yang sesuai adat/agama template (lainnya: akad nikah & resepsi)
  const ACARA = {
    bali: [['Pawiwahan', 'Kediaman mempelai pria', 'Jl. Kamboja No. 12, Kota Bandung'], ['Resepsi']],
    batak: [['Pemberkatan nikah', 'Gereja Kasih Karunia', 'Jl. Cemara No. 12, Kota Bandung'], ['Pesta unjuk', 'Gedung Serbaguna Mangadu']],
  };
  window.demoEvents = function (inv, template) {
    (ACARA[template] || []).forEach(([title, venue, address], i) => {
      const e = inv.events[i];
      e.title = title;
      if (venue) e.venue_name = venue;
      if (address) e.address = address;
    });
  };

  window.DEMO_INVITATION = {
    slug: 'demo',
    template: 'klasik',
    groom_name: 'Raka Pradipta',
    groom_nickname: 'Raka',
    groom_parents: 'Bapak Hendra Wijaya & Ibu Sri Lestari',
    bride_name: 'Nadia Kirana',
    bride_nickname: 'Nadia',
    bride_parents: 'Bapak Agus Santoso & Ibu Ratna Dewi',
    opening_text: null,
    cover_photo_path: null,
    music_path: null,
    rsvp_enabled: true,
    closing_photo_path: null,
    groom_photo_path: null,     // foto demo diisi demoPhotos() di atas
    bride_photo_path: null,
    love_story: [
      {
        date: 'Maret 2021',
        title: 'Awal bertemu',
        story: 'Kami pertama kali bertemu di sebuah acara kampus. Obrolan singkat hari itu ternyata menjadi awal dari banyak cerita.',
      },
      {
        date: 'Agustus 2024',
        title: 'Lamaran',
        story: 'Dengan restu kedua keluarga, kami memutuskan melangkah ke jenjang yang lebih serius.',
      },
      {
        date: 'Desember 2026',
        title: 'Hari bahagia',
        story: 'Kini kami siap mengikat janji suci. Doa restu Anda adalah hadiah terindah bagi kami.',
      },
    ],
    events: [
      {
        title: 'Akad nikah',
        starts_at: ymd + 'T08:00:00+07:00',
        ends_at: ymd + 'T10:00:00+07:00',
        venue_name: 'Masjid Raya Al-Falah',
        address: 'Jl. Melati No. 12, Kota Bandung',
        maps_url: 'https://maps.google.com/?q=Bandung',
      },
      {
        title: 'Resepsi',
        starts_at: ymd + 'T11:00:00+07:00',
        ends_at: ymd + 'T14:00:00+07:00',
        venue_name: 'Gedung Sasana Budaya',
        address: 'Jl. Kenanga No. 8, Kota Bandung',
        maps_url: 'https://maps.google.com/?q=Bandung',
      },
    ],
    photos: [],
    gifts: [
      { bank_name: 'BCA', account_holder: 'Raka Pradipta', account_number: '1234567890', qris_path: null },
      { bank_name: 'QRIS', account_holder: 'Nadia Kirana', account_number: null, qris_path: '/assets/demo/qris-contoh.svg' },
    ],
    messages: [
      { guest_name: 'Dimas', attendance: 'hadir', message: 'Selamat menempuh hidup baru! Semoga selalu rukun dan bahagia.', created_at: new Date().toISOString() },
      { guest_name: 'Putri & keluarga', attendance: 'tidak_hadir', message: 'Maaf belum bisa hadir, doa terbaik untuk kalian berdua.', created_at: new Date(Date.now() - 3600e3).toISOString() },
    ],
  };
})();
