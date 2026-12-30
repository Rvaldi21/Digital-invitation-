// =====================================================================
// admin/halaman-edit.js — HALAMAN SATU UNDANGAN
// Berisi kartu status (draft/terbit) dan tab-tab: Data, Acara, Cerita,
// Foto & musik, Amplop, RSVP, Bagikan. Isi tiap tab ada di file tab-*.js.
// =====================================================================

(function () {
  const { db, ui } = window.Admin;
  const { el } = ui;

  const TABS = [
    ['data', 'Data'],
    ['acara', 'Acara'],
    ['cerita', 'Cerita'],
    ['media', 'Foto & musik'],
    ['amplop', 'Amplop'],
    ['rsvp', 'RSVP'],
    ['bagikan', 'Bagikan'],
  ];

  const STATUS_INFO = {
    draft: 'Tamu belum bisa membuka undangan ini.',
    published: 'Tamu sudah bisa membuka undangan ini.',
    archived: 'Undangan ditutup, tamu tidak bisa membukanya.',
  };

  // Data undangan + jumlah acara, foto, dan rekening (untuk kartu kelengkapan)
  const QUERY = 'select=*,invitation_events(id),invitation_photos(id),gift_accounts(id)';

  // Bagian yang perlu diisi: [tab, nama, sudah terisi?, wajib?]
  function parts(inv) {
    const any = (key) => (inv[key] || []).length > 0;
    return [
      ['acara', 'Waktu & tempat acara', any('invitation_events'), true],
      ['data', 'Nama orang tua', !!(inv.groom_parents && inv.bride_parents)],
      ['cerita', 'Cerita', any('love_story')],
      ['media', 'Foto sampul', !!inv.cover_photo_path],
      ['media', 'Foto mempelai', !!(inv.groom_photo_path && inv.bride_photo_path)],
      ['media', 'Galeri foto', any('invitation_photos')],
      ['media', 'Musik', !!inv.music_path],
      ['amplop', 'Amplop digital', any('gift_accounts')],
    ];
  }

  // Kartu kelengkapan: berapa bagian yang sudah terisi + tombol ke yang kosong
  function progressCard(inv) {
    const all = parts(inv);
    const empty = all.filter((p) => !p[2]);
    const done = all.length - empty.length;
    return el('section', { class: 'lengkap', 'aria-label': 'Kelengkapan undangan' },
      el('p', { class: 'lengkap__judul' },
        el('strong', {}, empty.length ? 'Kelengkapan' : 'Semua bagian sudah terisi'),
        el('span', { class: 'muted small' }, `${done} dari ${all.length}`)),
      el('progress', { max: all.length, value: done, 'aria-hidden': 'true' }),
      empty.length > 0 && el('ul', { class: 'lengkap__kosong' },
        empty.map(([tab, name, , must]) => el('li', {},
          el('a', { class: must ? 'is-wajib' : null, href: `#/u/${inv.id}/${tab}` }, must ? `${name} (wajib)` : name)))),
    );
  }

  // Titik emas di tab yang masih punya bagian kosong
  function markTabs(nav, inv) {
    const empty = new Set(parts(inv).filter((p) => !p[2]).map((p) => p[0]));
    nav.querySelectorAll('.tab').forEach((a) => {
      const on = empty.has(a.dataset.tab);
      a.classList.toggle('is-kosong', on);
      a.title = on ? 'Masih ada yang belum diisi' : '';
    });
  }

  // Isi database berubah → kelengkapan dihitung ulang (ditunda sedikit supaya
  // upload banyak foto tidak memanggil database berkali-kali)
  let refresh = null;
  let refreshTimer;
  window.addEventListener('admin:data-berubah', () => {
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(() => { if (refresh) refresh().catch((err) => console.warn(err)); }, 500);
  });

  function statusCard(inv) {
    const publish = inv.status !== 'published';
    const btn = el('button', { class: publish ? 'btn btn--sm' : 'btn btn--ghost btn--sm', type: 'button' },
      publish ? 'Terbitkan' : 'Jadikan draft');
    btn.addEventListener('click', async () => {
      if (!await ui.bolehPindah()) return;
      // Undangan tanpa acara tidak ada gunanya bagi tamu: ingatkan dulu
      if (publish) {
        const ev = await db.select('invitation_events', `select=id&invitation_id=eq.${inv.id}&limit=1`).catch(() => [true]);
        if (!ev.length && !await ui.confirmBox(
          'Waktu dan tempat acara belum diisi, jadi tamu tidak akan tahu kapan dan di mana acaranya. Tetap terbitkan?',
          { okLabel: 'Tetap terbitkan', danger: false },
        )) return;
      }
      ui.busy(btn, 'Menyimpan…', async () => {
      await db.update('invitations', inv.id, { status: publish ? 'published' : 'draft' });
      ui.toast(publish ? 'Undangan diterbitkan. Tamu sudah bisa membukanya.' : 'Undangan dijadikan draft.');
      window.Admin.app.render();
      });
    });

    return el('div', { class: `status-card status-card--${inv.status}` },
      el('div', {},
        el('p', {}, el('strong', {}, 'Status: '), ui.statusBadge(inv.status)),
        el('p', { class: 'status-card__info muted small' }, STATUS_INFO[inv.status]),
      ),
      el('div', { class: 'actions' },
        inv.status === 'published'
          ? el('a', { class: 'btn btn--ghost btn--sm', href: ui.publicLink(inv.slug), target: '_blank', rel: 'noopener' }, 'Lihat')
          // Belum terbit: admin tetap bisa melihat hasilnya lewat mode pratinjau
          : el('a', {
            class: 'btn btn--ghost btn--sm', target: '_blank', rel: 'noopener',
            href: `/undangan/?u=${encodeURIComponent(inv.slug)}&pratinjau=1`,
          }, 'Pratinjau'),
        btn,
      ),
    );
  }

  window.Admin.views.edit = async function (id, tab) {
    const rows = /^[0-9a-f-]{36}$/.test(id)
      ? await db.select('invitations', `${QUERY}&id=eq.${id}`)
      : [];
    const inv = rows[0];
    if (!inv) {
      return el('div', { class: 'stack' },
        el('a', { class: 'back', href: '#/' }, '← Semua undangan'),
        el('p', { class: 'card' }, 'Undangan tidak ditemukan. Mungkin sudah dihapus.'),
      );
    }

    const current = TABS.some(([key]) => key === tab) ? tab : 'data';
    const body = el('div', { class: 'tab-body stack' });

    await window.Admin.tabs[current](inv, body);

    const nav = el('nav', { class: 'tabs', 'aria-label': 'Bagian undangan' },
      TABS.map(([key, label]) => el('a', {
        class: key === current ? 'tab is-active' : 'tab',
        href: `#/u/${inv.id}/${key}`,
        'data-tab': key,
        'aria-current': key === current ? 'page' : null,
      }, label)),
    );
    markTabs(nav, inv);
    // Di HP deretan tab bisa digeser: pastikan tab yang sedang dibuka terlihat
    const showActive = () => {
      const on = nav.querySelector('.is-active');
      nav.scrollLeft = on.offsetLeft - (nav.clientWidth - on.offsetWidth) / 2;
    };
    requestAnimationFrame(showActive);
    document.fonts.ready.then(showActive);   // lebar tab berubah setelah huruf termuat

    let progress = progressCard(inv);
    refresh = async () => {
      if (!progress.isConnected) return;
      const [fresh] = await db.select('invitations', `${QUERY}&id=eq.${id}`);
      if (!fresh || !progress.isConnected) return;
      const next = progressCard(fresh);
      progress.replaceWith(next);
      progress = next;
      markTabs(nav, fresh);
    };

    // Di HP: semua bertumpuk satu kolom. Di layar lebar (PC): bagian "samping"
    // (judul, status, menu tab) jadi kolom kiri, isi tab di kanan (lihat admin.css).
    return el('div', { class: 'edit' },
      el('div', { class: 'edit__side stack' },
        el('a', { class: 'back', href: '#/' }, '← Semua undangan'),
        el('div', {},
          el('h1', { class: 'page-title' }, `${inv.groom_name} & ${inv.bride_name}`),
          el('p', { class: 'muted small' }, `/${inv.slug}`),
        ),
        statusCard(inv),
        progress,
        nav,
      ),
      el('div', { class: 'edit__main' }, body),
    );
  };
})();
