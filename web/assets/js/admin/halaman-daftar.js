// =====================================================================
// admin/halaman-daftar.js — DAFTAR SEMUA UNDANGAN
// =====================================================================

(function () {
  const { db, ui } = window.Admin;
  const { el } = ui;
  const { TEMPLATES } = window.APP_CONFIG;

  const FILTERS = [['', 'Semua'], ['published', 'Terbit'], ['draft', 'Draft'], ['archived', 'Arsip']];

  // Hari acara pertama undangan ini, dan sisa harinya (null = belum ada acara)
  function withDay(r) {
    const date = (r.invitation_events || []).map((e) => e.starts_at).sort()[0] || null;
    return { ...r, date, days: date ? ui.daysUntil(date) : null };
  }

  // Urutan: acara terdekat dulu, lalu yang belum ada acara, lalu yang sudah lewat, arsip terakhir
  function rank(r) {
    if (r.status === 'archived') return 3;
    if (r.days === null) return 1;
    return r.days >= 0 ? 0 : 2;
  }
  function byDate(a, b) {
    const d = rank(a) - rank(b);
    if (d) return d;
    if (a.days === null || b.days === null) return 0;
    return a.days >= 0 ? a.days - b.days : b.days - a.days;
  }

  function dayText(n) {
    if (n === 0) return 'Hari ini';
    if (n === 1) return 'Besok';
    return n > 0 ? `${n} hari lagi` : 'Sudah lewat';
  }

  window.Admin.views.daftar = async function () {
    const data = await db.select('invitations',
      'select=id,slug,status,template,groom_name,bride_name,updated_at,invitation_events(starts_at),rsvps(count)' +
      '&order=updated_at.desc');
    const rows = data.map(withDay).sort(byDate);
    let filter = '';

    const search = el('input', {
      type: 'search', placeholder: 'Cari nama atau link…', 'aria-label': 'Cari undangan',
    });
    const list = el('ul', { class: 'inv-list' });

    // Gambar kecil sampul template yang dipakai
    function thumb(key) {
      const k = TEMPLATES[key] ? key : 'klasik';
      const img = el('img', {
        class: 'inv-card__img', src: `/assets/contoh-template/${k}.jpg`, alt: `Template ${TEMPLATES[k].label}`,
        loading: 'lazy', decoding: 'async', width: 390, height: 844,
      });
      img.style.background = TEMPLATES[k].color;
      return img;
    }

    const chips = FILTERS.map(([key, label]) => {
      const n = key ? rows.filter((r) => r.status === key).length : rows.length;
      const b = el('button', { class: 'chip', type: 'button', 'data-key': key }, `${label} ${n}`);
      b.addEventListener('click', () => { filter = key; draw(); });
      return b;
    });

    function card(r) {
      const rsvpCount = r.rsvps && r.rsvps[0] ? r.rsvps[0].count : 0;
      return el('li', {},
        el('a', { class: 'inv-card', href: `#/u/${r.id}` },
          thumb(r.template),
          el('div', { class: 'inv-card__isi' },
            el('div', { class: 'inv-card__top' },
              el('strong', {}, `${r.groom_name} & ${r.bride_name}`),
              ui.statusBadge(r.status),
            ),
            el('p', { class: 'muted small' }, `/${r.slug}`),
            el('p', { class: 'inv-card__hari' },
              r.date
                ? [el('strong', { class: r.days >= 0 && r.days <= 14 ? 'is-dekat' : null }, dayText(r.days)),
                  el('span', { class: 'small' }, ui.fmtDate(r.date))]
                : el('span', { class: 'small inv-card__kurang' }, 'Waktu acara belum diisi')),
            el('p', { class: 'muted small' }, rsvpCount ? `${rsvpCount} RSVP masuk` : 'Belum ada RSVP'),
          ),
        ),
      );
    }

    function draw() {
      const q = search.value.trim().toLowerCase();
      const shown = rows.filter((r) =>
        (!filter || r.status === filter) && (!q || `${r.groom_name} ${r.bride_name} ${r.slug}`.toLowerCase().includes(q)));
      chips.forEach((b) => {
        const on = b.dataset.key === filter;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', on);
      });
      if (shown.length) list.replaceChildren(...shown.map(card));
      else list.replaceChildren(el('li', { class: 'empty' },
        rows.length ? 'Tidak ada yang cocok.' : 'Belum ada undangan. Tekan "Buat undangan" untuk mulai.'));
    }

    search.addEventListener('input', draw);
    draw();

    return el('div', { class: 'stack' },
      el('div', { class: 'page-head' },
        el('h1', { class: 'page-title' }, 'Undangan'),
        el('a', { class: 'btn', href: '#/baru' }, 'Buat undangan'),
      ),
      rows.length > 3 && search,
      rows.length > 1 && el('div', { class: 'chips', role: 'group', 'aria-label': 'Saring status' }, chips),
      list,
      el('p', { class: 'small' }, el('a', { href: '#/cadangan' }, 'Cadangan data')),
    );
  };
})();
