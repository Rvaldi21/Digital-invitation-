// =====================================================================
// admin/halaman-cadangan.js — CADANGAN DATA
//
// Melihat, mengunduh, dan memulihkan salinan harian yang disimpan di
// Cloudflare (worker/cadangan.js). Memulihkan hanya MENAMBAH data yang
// hilang; data yang masih ada tidak pernah ditimpa atau dihapus.
// =====================================================================

(function () {
  const { auth, db, ui } = window.Admin;
  const { el } = ui;
  const TELAT = 2 * 24 * 60 * 60 * 1000;   // cadangan lebih tua dari 2 hari → beri peringatan

  async function minta(path = '', method = 'GET') {
    let res;
    try {
      res = await fetch(`/api/cadangan${path}`, { method, headers: { Authorization: 'Bearer ' + await auth.accessToken() } });
    } catch (err) {
      if (err.sessionExpired) throw err;
      throw new Error('Tidak bisa terhubung. Periksa koneksi internet.');
    }
    const data = await res.json().catch(() => null);
    if (!res.ok || !data) throw new Error((data && data.pesan) || 'Cadangan hanya bisa dibuka di situs online, bukan saat tes lokal.');
    return data;
  }

  const ringkas = (c) => `${c.undangan} undangan, ${c.rsvp} RSVP`;

  function unduh(isi, waktu) {
    const url = URL.createObjectURL(new Blob([JSON.stringify(isi)], { type: 'application/json' }));
    el('a', { href: url, download: `cadangan-lawangsari-${waktu.slice(0, 10)}.json` }).click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }

  // ---------- Isi satu cadangan ----------

  async function tampilkanIsi(box, isi, waktu) {
    const data = isi && isi.data;
    if (!data || !Array.isArray(data.invitations)) throw new Error('File ini bukan cadangan Lawangsari.');
    const ada = new Set((await db.select('invitations', 'select=id')).map((r) => r.id));

    async function pulihkan(tombol, inv) {
      const nama = inv ? `undangan ${inv.groom_name} & ${inv.bride_name}` : 'semua undangan';
      if (!await ui.confirmBox(
        `Pulihkan ${nama}? Yang hilang akan ditambahkan lagi, termasuk RSVP, acara, atau rekening yang dulu sengaja dihapus. ` +
        'Data yang masih ada tidak diubah. File foto tidak ikut cadangan, jadi foto undangan yang sudah dihapus harus diunggah lagi.',
        { okLabel: 'Pulihkan', danger: false })) return;
      await ui.busy(tombol, 'Memulihkan…', async () => {
        const h = await db.rpc('pulihkan_cadangan', { p_data: data, p_id: inv ? inv.id : null });
        const total = Object.values(h).reduce((a, b) => a + b, 0);
        ui.toast(total ? `${total} data dipulihkan (${h.invitations} undangan, ${h.rsvps} RSVP).` : 'Tidak ada yang hilang. Semua data masih ada.');
        await tampilkanIsi(box, isi, waktu);
      });
    }

    const semua = el('button', { class: 'btn', type: 'button' }, 'Pulihkan semua');
    semua.addEventListener('click', () => pulihkan(semua, null));
    const simpan = el('button', { class: 'btn btn--ghost', type: 'button', onclick: () => unduh(isi, waktu) }, 'Unduh file');
    const judul = el('h2', { class: 'card-title', tabindex: '-1' }, `Isi cadangan ${ui.fmtDateTime(waktu)}`);

    box.replaceChildren(el('section', { class: 'card stack' },
      judul,
      el('ul', { class: 'cadangan-list' }, data.invitations.map((inv) => {
        const b = el('button', { class: 'btn btn--ghost', type: 'button' }, 'Pulihkan');
        b.addEventListener('click', () => pulihkan(b, inv));
        const n = (data.rsvps || []).filter((r) => r.invitation_id === inv.id).length;
        return el('li', {},
          el('div', {},
            el('strong', {}, `${inv.groom_name} & ${inv.bride_name}`),
            el('p', { class: 'muted small' }, `/${inv.slug}, ${n} RSVP`),
            !ada.has(inv.id) && el('p', { class: 'small cadangan-hilang' }, 'Sudah tidak ada di database')),
          b);
      })),
      !data.invitations.length && el('p', { class: 'muted' }, 'Cadangan ini kosong.'),
      el('div', { class: 'actions' }, simpan, data.invitations.length > 0 && semua),
    ));
    judul.focus();
    judul.scrollIntoView({ block: 'nearest' });
  }

  // ---------- Halaman ----------

  window.Admin.views.cadangan = async function () {
    const info = await minta();
    const isiBox = el('div', { class: 'stack' });
    const utama = el('section', { class: 'card stack' });
    const daftar = el('section', { class: 'card stack' });

    function gambarUtama() {
      const terbaru = info.daftar[0];
      const tombol = el('button', { class: 'btn', type: 'button' }, info.aktif ? 'Cadangkan sekarang' : 'Aktifkan');
      tombol.addEventListener('click', () => ui.busy(tombol, 'Menyalin data…', async () => {
        const baru = await minta(info.aktif ? '' : '/aktifkan', 'POST');
        info.aktif = true;
        info.status = { waktu: baru.waktu, berhasil: true };
        info.daftar.unshift(baru);   // daftar di Cloudflare baru ikut berubah setelah ±1 menit
        gambar();
        ui.toast(`Cadangan tersimpan: ${ringkas(baru)}.`);
      }));

      let peringatan = null;
      if (info.aktif && info.status && !info.status.berhasil) peringatan = `Percobaan terakhir (${ui.fmtDateTime(info.status.waktu)}) gagal: ${info.status.pesan}`;
      else if (info.aktif && terbaru && Date.now() - new Date(terbaru.waktu) > TELAT) peringatan = 'Sudah lebih dari 2 hari tidak ada cadangan baru. Tekan "Cadangkan sekarang".';

      utama.replaceChildren(
        el('h2', { class: 'card-title' }, info.aktif ? 'Cadangan harian aktif' : 'Cadangan harian belum aktif'),
        el('p', { class: 'muted small' },
          'Data undangan, rekening, RSVP, dan ucapan disalin otomatis tiap hari ke Cloudflare, terpisah dari Supabase. ' +
          'Disimpan 35 hari; salinan tanggal 1 disimpan sekitar setahun. File foto tidak ikut, jadi simpan foto aslinya.'),
        peringatan ? el('p', { class: 'form-msg form-msg--warn' }, peringatan) : '',
        el('div', { class: 'actions' }, tombol),
      );
    }

    function gambarDaftar() {
      const buka = ui.filePicker('Buka dari file', 'application/json,.json', async ([file]) => {
        let isi;
        try { isi = JSON.parse(await file.text()); } catch { throw new Error('File ini bukan cadangan Lawangsari.'); }
        await tampilkanIsi(isiBox, isi, isi.dibuat || new Date().toISOString());
      }, { ghost: true });

      daftar.replaceChildren(
        el('h2', { class: 'card-title' }, 'Salinan tersimpan'),
        info.daftar.length
          ? el('ul', { class: 'cadangan-list cadangan-list--gulir' }, info.daftar.map((c) => {
            const b = el('button', { class: 'btn btn--ghost', type: 'button', 'aria-label': `Lihat cadangan ${ui.fmtDateTime(c.waktu)}` }, 'Lihat');
            b.addEventListener('click', () => ui.busy(b, 'Membuka…', async () => tampilkanIsi(isiBox, await minta(`/${c.waktu}`), c.waktu)));
            return el('li', {},
              el('div', {}, el('strong', {}, ui.fmtDateTime(c.waktu)), el('p', { class: 'muted small' }, ringkas(c))), b);
          }))
          : el('p', { class: 'muted' }, 'Belum ada salinan.'),
        el('div', { class: 'actions' }, buka),
      );
    }

    function gambar() { gambarUtama(); gambarDaftar(); }
    gambar();

    return el('div', { class: 'stack' },
      el('div', { class: 'page-head' },
        el('h1', { class: 'page-title' }, 'Cadangan data'),
        el('a', { class: 'btn btn--ghost', href: '#/' }, 'Kembali')),
      utama, daftar, isiBox);
  };
})();
