// =====================================================================
// undangan.js — MENAMPILKAN ISI UNDANGAN
// Link: /undangan/?u=<slug>&to=<nama tamu>
//   contoh: /undangan/?u=aldi-alfin&to=Budi%20Santoso
// Tambahan:
//   &t=<template>   ganti tampilan, hanya untuk demo & pratinjau
//                   (contoh katalog: /undangan/?u=demo&t=rustic)
//   &pratinjau=1    admin melihat undangan draft (butuh login di panel admin)
//
// KEAMANAN: semua teks dari database dimasukkan dengan textContent
// (bukan innerHTML), jadi ucapan tamu yang berisi kode tidak akan jalan.
// =====================================================================

(function () {
  const cfg = window.APP_CONFIG;
  let T = cfg.TEXT;   // diganti setelah template diketahui (teks khusus template)
  const $ = (id) => document.getElementById(id);

  const params = new URLSearchParams(location.search);
  const slug = (params.get('u') || 'demo').trim().toLowerCase();
  const guestName = (params.get('to') || '').trim().slice(0, 100);
  const templateParam = (params.get('t') || '').trim().toLowerCase();
  const preview = params.get('pratinjau') === '1' && !API.isDemoMode(slug);

  // ---------- Pembantu ----------

  // Membuat elemen dengan aman: el('p', { class: 'x' }, 'teks', anakLain)
  function el(tag, attrs, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === null || v === undefined || v === false) continue;
      if (k === 'class') node.className = v;
      else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
      else node.setAttribute(k, v);
    }
    for (const c of children) {
      if (c === null || c === undefined || c === false) continue;
      node.append(c instanceof Node ? c : document.createTextNode(String(c)));
    }
    return node;
  }

  function setText(id, value) { $(id).textContent = value || ''; }

  function firstName(full) { return (full || '').split(' ')[0]; }
  // Nama yang tampil di sampul & penutup: nama panggilan, kalau kosong nama depan
  const groomCall = (inv) => (inv.groom_nickname || '').trim() || firstName(inv.groom_name);
  const brideCall = (inv) => (inv.bride_nickname || '').trim() || firstName(inv.bride_name);

  const fmtDate = new Intl.DateTimeFormat(cfg.LOCALE, {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: cfg.TIMEZONE,
  });
  const fmtTime = new Intl.DateTimeFormat(cfg.LOCALE, {
    hour: '2-digit', minute: '2-digit', hour12: false, timeZone: cfg.TIMEZONE,
  });

  function timeRange(ev) {
    const start = fmtTime.format(new Date(ev.starts_at));
    if (!ev.ends_at) return `${start} ${cfg.TIMEZONE_LABEL} – selesai`;
    return `${start} – ${fmtTime.format(new Date(ev.ends_at))} ${cfg.TIMEZONE_LABEL}`;
  }

  function isSafeUrl(url) {
    try { return new URL(url).protocol === 'https:'; } catch { return false; }
  }

  function showStatus(message) {
    setText('status-text', message);
    $('status').hidden = false;
  }

  // ---------- Template ----------

  // Template dari data undangan; ?t= hanya berlaku di demo & pratinjau
  function chooseTemplate(inv) {
    const wanted = (API.isDemoMode(slug) || preview) && templateParam ? templateParam : inv.template;
    return Object.prototype.hasOwnProperty.call(cfg.TEMPLATES, wanted) ? wanted : 'klasik';
  }

  // Memuat file tampilan template. Halaman baru ditampilkan setelah file
  // ini siap, supaya tamu tidak melihat tampilan berganti-ganti.
  function loadTemplate(key) {
    const tpl = cfg.TEMPLATES[key];
    T = { ...cfg.TEXT, ...(tpl.TEXT || {}) };
    document.documentElement.dataset.template = key;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta && tpl.color) meta.content = tpl.color;
    if (key === 'klasik') return Promise.resolve();   // memakai undangan.css saja

    return new Promise((resolve) => {
      const link = el('link', { rel: 'stylesheet', href: `/assets/css/template-${key}.css` });
      link.addEventListener('load', resolve);
      link.addEventListener('error', resolve);   // gagal → tetap tampil dengan gaya klasik
      setTimeout(resolve, 5000);                 // internet lambat → jangan menunggu selamanya
      document.head.append(link);
    });
  }

  // ---------- Bagian-bagian halaman ----------

  function renderCover(inv, tpl) {
    // Tulisan khas template (kaligrafi Arab / aksara Jawa) dari config.js
    if (tpl.SCRIPT) {
      setText('cover-script', tpl.SCRIPT.text);
      $('cover-script').lang = tpl.SCRIPT.lang;
      $('cover-script').dir = tpl.SCRIPT.lang === 'ar' ? 'rtl' : 'auto';
      $('cover-script').hidden = false;
    }
    // Foto sampul sebagai latar sampul & latar semua layar
    // (hanya template yang mengatur .cover--foto / html.foto-sampul, mis. keraton)
    if (inv.cover_photo_path) {
      document.documentElement.style.setProperty('--foto-sampul', `url("${API.mediaUrl(inv.cover_photo_path)}")`);
      document.documentElement.classList.add('foto-sampul');
      $('cover').classList.add('cover--foto');
      if (tpl.SLIDE_SAMPUL) setupSlides(inv);
    }
    if (tpl.AMPLOP) setupEnvelope(inv);
    setText('cover-lead', T.coverLead);
    setText('cover-monogram',
      `${groomCall(inv).charAt(0)}${brideCall(inv).charAt(0)}`.toUpperCase());
    setText('cover-groom', groomCall(inv));
    setText('cover-bride', brideCall(inv));
    setText('cover-date', inv.events.length ? fmtDate.format(new Date(inv.events[0].starts_at)) : '');
    setText('cover-greeting', T.coverGreeting);
    setText('cover-guest', guestName || T.coverDefaultGuest);
    $('cover-guest').classList.toggle('is-panjang', guestName.length > 32);   // nama panjang → huruf kecil
    setText('open-btn', T.coverOpen);
    document.title = `${groomCall(inv)} & ${brideCall(inv)} | Undangan Pernikahan`;
  }

  // Foto sampul memenuhi layar, bergantian dengan foto galeri paling depan
  // (template dengan SLIDE_SAMPUL). Foto berikutnya baru diunduh setelah foto
  // pertama tampil; foto yang gagal dimuat dilewati. Berhenti saat sampul dibuka.
  let stopSlides = () => {};
  function setupSlides(inv) {
    const box = $('slide');
    const max = Math.max(1, Number(cfg.SLIDE_JUMLAH) || 1);
    const urls = [...new Set([inv.cover_photo_path, ...inv.photos.map((p) => p.storage_path)])]
      .slice(0, max).map((path) => API.mediaUrl(path));
    const slides = [];
    let stopped = false, now = 0, timer = null;

    const load = (url) => new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const node = el('span', { class: 'slide__foto' });
        node.style.setProperty('--foto', `url("${url}")`);
        if (!slides.length) node.classList.add('is-tampil');
        slides.push(node);
        box.append(node);
        resolve();
      };
      img.onerror = resolve;
      img.src = url;
    });

    (async () => {
      for (const url of urls) {
        if (stopped) return;
        await load(url);
      }
      if (stopped || slides.length < 2) return;
      timer = setInterval(() => {
        slides[now].classList.remove('is-tampil');
        now = (now + 1) % slides.length;
        slides[now].classList.add('is-tampil');
      }, Number(cfg.SLIDE_JEDA) || 4500);
    })();

    box.hidden = false;
    $('cover').classList.add('cover--slide');
    stopSlides = () => { stopped = true; clearInterval(timer); };
  }

  // Sampul amplop (template dengan AMPLOP): nama tamu di muka amplop, inisial di segel
  function setupEnvelope(inv) {
    const foto = inv.cover_photo_path || inv.closing_photo_path;
    if (foto) {
      $('amplop-foto').src = API.mediaUrl(foto);
      $('amplop-foto').hidden = false;
    }
    setText('amplop-nama', `${groomCall(inv)} & ${brideCall(inv)}`);
    setText('amplop-segel', `${groomCall(inv).charAt(0)}${brideCall(inv).charAt(0)}`.toUpperCase());
    $('amplop').append(document.querySelector('.cover__guest'));
    $('amplop').hidden = false;
    $('cover').classList.add('cover--amplop');
  }

  // Layar pertama setelah sampul dibuka: foto, nama, tanggal
  function renderHero(inv) {
    if (inv.cover_photo_path) {
      const img = $('cover-photo');
      img.src = API.mediaUrl(inv.cover_photo_path);
      img.alt = `${inv.groom_name} dan ${inv.bride_name}`;
      img.hidden = false;
    }
    setText('hero-lead', T.coverLead);
    setText('hero-groom', groomCall(inv));
    setText('hero-bride', brideCall(inv));
    setText('hero-date', inv.events.length ? fmtDate.format(new Date(inv.events[0].starts_at)) : '');
  }

  function renderQuote(quote) {
    if (!quote) return;
    setText('quote-arab', quote.arab);
    setText('quote-text', quote.text);
    setText('quote-source', quote.source);
    $('quote-arab').hidden = !quote.arab;
    $('quote-section').hidden = false;
  }

  function renderIntro(inv) {
    setText('opening', inv.opening_text || T.openingDefault);
    setText('groom-name', inv.groom_name);
    setText('bride-name', inv.bride_name);
    setText('groom-parents', inv.groom_parents ? `${T.sonOf} ${inv.groom_parents}` : '');
    setText('bride-parents', inv.bride_parents ? `${T.daughterOf} ${inv.bride_parents}` : '');
    for (const who of ['groom', 'bride']) {
      const path = inv[`${who}_photo_path`];
      if (!path) continue;
      const img = $(`${who}-photo`);
      img.addEventListener('error', () => { img.hidden = true; });
      img.src = API.mediaUrl(path);
      img.alt = `Foto ${inv[`${who}_name`]}`;
      img.hidden = false;
      $('s-mempelai').classList.add('intro--foto');
    }
    if (inv.closing_photo_path) {
      const img = $('closing-photo');
      img.src = API.mediaUrl(inv.closing_photo_path);
      img.alt = `${inv.groom_name} dan ${inv.bride_name}`;
      img.loading = 'lazy';
      img.hidden = false;
      $('closing-mark').hidden = true;
    }
    setText('closing', T.closing);
    setText('closing-names', `${groomCall(inv)} & ${brideCall(inv)}`);
  }

  // Tanggal kalender (tahun, bulan, hari) menurut zona waktu undangan
  function localDay(iso) {
    const parts = new Intl.DateTimeFormat('en-US', {
      year: 'numeric', month: 'numeric', day: 'numeric', timeZone: cfg.TIMEZONE,
    }).formatToParts(new Date(iso));
    const get = (type) => Number(parts.find((p) => p.type === type).value);
    return { y: get('year'), m: get('month'), d: get('day') };
  }

  // Kalender bulan acara pertama; semua tanggal acara di bulan itu ditandai
  function renderCalendar(inv) {
    const { y, m } = localDay(inv.events[0].starts_at);
    const marked = new Set(inv.events.map((ev) => localDay(ev.starts_at))
      .filter((t) => t.y === y && t.m === m).map((t) => t.d));
    const box = $('kalender');
    for (const name of ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']) {
      box.append(el('span', { class: 'kalender__hari' }, name));
    }
    const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
    const total = new Date(Date.UTC(y, m, 0)).getUTCDate();
    for (let d = 1; d <= total; d++) {
      const cell = el('span', { class: marked.has(d) ? 'kalender__tgl is-acara' : 'kalender__tgl' }, d);
      if (d === 1) cell.style.gridColumnStart = first + 1;
      box.append(cell);
    }
    box.setAttribute('aria-label', `Kalender, tanggal acara: ${[...marked].join(', ')}`);
  }

  // Tombol simpan acara: Google Calendar (satu catatan berisi semua acara)
  // dan file .ics untuk iPhone/Outlook (satu catatan per acara)
  function renderSaveDate(inv) {
    const HOUR = 3600e3;
    const stamp = (ms) => new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, '');
    const startOf = (ev) => new Date(ev.starts_at).getTime();
    const endOf = (ev) => (ev.ends_at ? new Date(ev.ends_at).getTime() : startOf(ev) + 2 * HOUR);
    const place = (ev) => [ev.venue_name, ev.address].filter(Boolean).join(', ');
    const title = `${T.calendarEvent} ${groomCall(inv)} & ${brideCall(inv)}`;
    const link = `${location.origin}${location.pathname}?u=${encodeURIComponent(slug)}`;

    const first = inv.events[0];
    const dayKey = (ev) => Object.values(localDay(ev.starts_at)).join('-');
    const sameDay = inv.events.filter((ev) => dayKey(ev) === dayKey(first));
    const details = inv.events.map((ev) =>
      [ev.title, `${fmtDate.format(new Date(ev.starts_at))}, ${timeRange(ev)}`, place(ev)].filter(Boolean).join('\n'));
    const google = new URL('https://calendar.google.com/calendar/render');
    google.search = new URLSearchParams({
      action: 'TEMPLATE',
      text: title,
      dates: `${stamp(startOf(first))}/${stamp(Math.max(...sameDay.map(endOf)))}`,
      location: place(first),
      details: [...details, link].join('\n\n'),
    });
    $('simpan-google').href = google.href;
    setText('simpan-google', T.calendarSave);
    setText('simpan-ics', T.calendarFile);

    // Aturan file .ics: tanda khusus diberi "\\", baris dipotong maksimal 75 byte
    const esc = (text) => String(text).replace(/\r/g, '').replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n');
    const fold = (line) => {
      const out = [];
      let part = '', size = 0;
      for (const ch of line) {
        const n = new TextEncoder().encode(ch).length;
        if (size + n > 73) { out.push(part); part = ''; size = 0; }
        part += ch; size += n;
      }
      return [...out, part].join('\r\n ');
    };
    $('simpan-ics').addEventListener('click', () => {
      const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Lawangsari//Undangan//ID', 'CALSCALE:GREGORIAN'];
      inv.events.forEach((ev, i) => lines.push(
        'BEGIN:VEVENT', `UID:${slug}-${i}@lawangsari`, `DTSTAMP:${stamp(Date.now())}`,
        `DTSTART:${stamp(startOf(ev))}`, `DTEND:${stamp(endOf(ev))}`,
        `SUMMARY:${esc(`${ev.title}: ${title}`)}`, `LOCATION:${esc(place(ev))}`, `DESCRIPTION:${esc(link)}`,
        'END:VEVENT'));
      lines.push('END:VCALENDAR');
      const url = URL.createObjectURL(new Blob([lines.map(fold).join('\r\n') + '\r\n'], { type: 'text/calendar' }));
      const a = el('a', { href: url, download: `undangan-${slug}.ics` });
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    });
  }

  function renderCountdown(inv) {
    if (!inv.events.length) return;
    const target = new Date(inv.events[0].starts_at).getTime();
    if (target <= Date.now()) return;

    $('countdown-section').hidden = false;
    setText('countdown-title', T.countdownTitle);
    setText('countdown-date', fmtDate.format(new Date(target)));
    renderCalendar(inv);
    renderSaveDate(inv);

    const pad = (n) => String(n).padStart(2, '0');
    function tick() {
      const left = Math.max(0, target - Date.now());
      const s = Math.floor(left / 1000);
      setText('cd-days', Math.floor(s / 86400));
      setText('cd-hours', pad(Math.floor((s % 86400) / 3600)));
      setText('cd-mins', pad(Math.floor((s % 3600) / 60)));
      setText('cd-secs', pad(s % 60));
      if (left === 0) clearInterval(timer);
    }
    tick();
    const timer = setInterval(tick, 1000);
  }

  function renderEvents(inv) {
    if (!inv.events.length) return;
    $('events-section').hidden = false;
    setText('events-title', T.eventsTitle);
    const box = $('events');
    for (const ev of inv.events) {
      box.append(el('article', { class: 'event', 'data-anim': 'naik' },
        el('h3', { class: 'event__title' }, ev.title),
        el('p', { class: 'event__date' }, fmtDate.format(new Date(ev.starts_at))),
        el('p', { class: 'event__time' }, timeRange(ev)),
        ev.venue_name && el('p', { class: 'event__venue' }, ev.venue_name),
        ev.address && el('p', { class: 'event__address' }, ev.address),
        ev.maps_url && isSafeUrl(ev.maps_url) &&
          el('a', { class: 'btn btn--ghost', href: ev.maps_url, target: '_blank', rel: 'noopener noreferrer' }, T.openMaps),
      ));
    }
  }

  // Cerita cinta: garis waktu. Isinya dari kolom love_story (diisi di panel admin).
  function renderStory(inv) {
    const items = (Array.isArray(inv.love_story) ? inv.love_story : [])
      .filter((s) => s && (s.title || s.story));
    if (!items.length) return;
    $('story-section').hidden = false;
    setText('story-title', T.storyTitle);
    const box = $('story');
    items.forEach((s, i) => {
      box.append(el('li', { class: 'story__item', 'data-anim': i % 2 ? 'kanan' : 'kiri' },
        s.date && el('p', { class: 'story__date' }, String(s.date)),
        s.title && el('h3', { class: 'story__title' }, String(s.title)),
        s.story && el('p', { class: 'story__text' }, String(s.story)),
      ));
    });
  }

  // Promosi Lawangsari di bawah layar penutup (config.js → PROMO)
  function renderPromo() {
    const P = cfg.PROMO;
    if (!P || !P.TAMPIL) return;
    const B = cfg.BERANDA || {};
    const site = ((cfg.ADMIN && cfg.ADMIN.SITE_URL) || location.origin).replace(/\/+$/, '') + '/';
    setText('promo-teks', P.TEKS);
    const nama = $('promo-nama');
    nama.textContent = P.NAMA;
    nama.href = site;
    setText('promo-ajakan', P.AJAKAN);

    const links = [];
    const wa = String(B.WHATSAPP || '').replace(/\D/g, '');
    if (wa) links.push(['WhatsApp', `https://wa.me/${wa}?text=${encodeURIComponent(P.PESAN_WA)}`]);
    if (B.INSTAGRAM) links.push(['Instagram', `https://instagram.com/${encodeURIComponent(B.INSTAGRAM)}`]);
    if (B.TIKTOK) links.push(['TikTok', `https://www.tiktok.com/@${encodeURIComponent(B.TIKTOK)}`]);
    links.push(['Lihat paket', site + '#paket']);
    $('promo-tautan').append(...links.map(([label, href]) =>
      el('a', { href, target: '_blank', rel: 'noopener' }, label)));
    $('promo').hidden = false;
  }

  function renderGallery(inv) {
    if (!inv.photos.length) return;
    $('gallery-section').hidden = false;
    setText('gallery-title', T.galleryTitle);
    const box = $('gallery');
    box.classList.toggle('gallery--odd', inv.photos.length % 2 === 1);
    inv.photos.forEach((p, i) => {
      const src = API.mediaUrl(p.storage_path);
      const alt = p.caption || `Foto ${i + 1}`;
      box.append(el('button', {
        type: 'button',
        'aria-label': `Perbesar ${alt}`,
        onclick: () => openLightbox(src, alt),
        'data-anim': 'zoom',
      }, el('img', { src, alt, loading: 'lazy', decoding: 'async' })));
    });
  }

  function openLightbox(src, alt) {
    const box = $('lightbox');
    $('lightbox-img').src = src;
    $('lightbox-img').alt = alt;
    box.onclick = () => box.close();
    box.showModal();
  }

  function copyText(text, button) {
    const done = () => {
      const old = button.textContent;
      button.textContent = T.copied;
      setTimeout(() => { button.textContent = old; }, 1800);
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, () => fallback());
    } else fallback();

    function fallback() {
      const ta = el('textarea', { readonly: '' }, text);
      ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.append(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch { /* abaikan */ }
      ta.remove();
    }
  }

  function renderGifts(inv) {
    if (!inv.gifts.length) return;
    $('gift-section').hidden = false;
    setText('gift-title', T.giftTitle);
    setText('gift-intro', T.giftIntro);
    const box = $('gifts');
    for (const g of inv.gifts) {
      const number = (g.account_number || '').replace(/[\s-]/g, '');
      const copyBtn = number && el('button', { class: 'btn btn--ghost', type: 'button' }, T.copy);
      if (copyBtn) copyBtn.addEventListener('click', () => copyText(number, copyBtn));
      const holder = () => g.account_holder && el('p', { class: 'gift__holder' }, `a.n. ${g.account_holder}`);

      // Rekening: berbentuk kartu ATM bermotif template (token --atm-* di CSS)
      if (number) box.append(el('div', { class: 'gift gift--rekening', 'data-anim': 'naik' },
        el('p', { class: 'gift__bank' }, g.bank_name),
        el('span', { class: 'gift__chip', 'aria-hidden': 'true' }),
        el('p', { class: 'gift__number' }, g.account_number),
        holder(),
        copyBtn,
      ));

      // QRIS: ketuk untuk memperbesar, atau simpan untuk diunggah di aplikasi bank
      if (g.qris_path) {
        const src = API.mediaUrl(g.qris_path);
        const alt = `QRIS ${g.account_holder || ''}`.trim();
        const saveBtn = el('button', { class: 'btn btn--ghost', type: 'button' }, T.qrisSave);
        saveBtn.addEventListener('click', () => saveImage(src, alt, saveBtn));
        box.append(el('div', { class: 'gift gift--qris', 'data-anim': 'naik' },
          el('button', { class: 'gift__perbesar', type: 'button', 'aria-label': `Perbesar ${alt}`, onclick: () => openLightbox(src, alt) },
            el('img', { class: 'gift__qris', src, alt, loading: 'lazy' })),
          el('div', { class: 'gift__isi' },
            el('p', { class: 'gift__bank' }, (!number && g.bank_name) || 'QRIS'),
            holder(),
            el('p', { class: 'gift__petunjuk' }, T.qrisHint),
            saveBtn),
        ));
      }
    }
  }

  // Unduh gambar dari Storage; kalau gagal, buka gambarnya supaya bisa disimpan manual
  async function saveImage(src, name, button) {
    button.disabled = true;
    try {
      const res = await fetch(src);
      if (!res.ok) throw new Error(res.status);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const ext = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/svg+xml': 'svg' }[blob.type] || 'webp';
      const a = el('a', { href: url, download: `${name}.${ext}` });
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    } catch {
      openLightbox(src, name);
    } finally {
      button.disabled = false;
    }
  }

  function messageItem(m) {
    return el('li', { class: 'message' },
      el('div', { class: 'message__head' },
        el('span', { class: 'message__name' }, m.guest_name),
        el('span', { class: 'message__att' }, cfg.ATTENDANCE_LABELS[m.attendance] || ''),
      ),
      el('p', { class: 'message__text' }, m.message),
    );
  }

  function renderMessages(list) {
    setText('messages-title', T.messagesTitle);
    const box = $('messages');
    box.replaceChildren();
    if (!list.length) {
      box.append(el('li', { class: 'messages__empty' }, T.messagesEmpty));
      return;
    }
    list.forEach((m) => box.append(messageItem(m)));
  }

  function renderRsvp(inv) {
    setText('rsvp-title', T.rsvpTitle);
    renderMessages(inv.messages);

    if (!inv.rsvp_enabled) {
      $('rsvp-form').hidden = true;
      $('rsvp-closed').hidden = false;
      setText('rsvp-closed', T.rsvpClosed);
      return;
    }

    const form = $('rsvp-form');
    $('rsvp-name').value = guestName;
    $('rsvp-message').maxLength = cfg.MAX_MESSAGE;
    setText('rsvp-submit', T.rsvpSend);

    // Pilihan kehadiran
    const att = $('rsvp-attendance');
    Object.entries(cfg.ATTENDANCE_LABELS).forEach(([value, label], i) => {
      att.append(el('label', {},
        el('input', { type: 'radio', name: 'attendance', value, checked: i === 0 ? '' : null }),
        el('span', {}, label),
      ));
    });

    // Jumlah tamu 1..MAX
    const count = $('rsvp-count');
    for (let n = 1; n <= cfg.MAX_GUESTS; n++) count.append(el('option', { value: n }, `${n} orang`));

    // Jumlah tamu hanya relevan jika hadir
    form.addEventListener('change', () => {
      $('rsvp-count-field').hidden = form.attendance.value === 'tidak_hadir';
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const errBox = $('rsvp-error');
      const okBox = $('rsvp-ok');
      errBox.hidden = true; okBox.hidden = true;

      const data = {
        name: $('rsvp-name').value.trim(),
        attendance: form.attendance.value,
        count: form.attendance.value === 'tidak_hadir' ? 1 : Number(count.value),
        message: $('rsvp-message').value.trim(),
      };
      if (!data.name) {
        errBox.textContent = 'Isi nama Anda terlebih dahulu.';
        errBox.hidden = false;
        $('rsvp-name').focus();
        return;
      }

      const btn = $('rsvp-submit');
      btn.disabled = true;
      btn.textContent = T.rsvpSending;
      try {
        if (preview) await new Promise((r) => setTimeout(r, 400));   // pratinjau: tidak dikirim
        else await API.submitRsvp(slug, data);
        okBox.textContent = T.rsvpThanks;
        okBox.hidden = false;
        if (data.message) {
          inv.messages.unshift({ guest_name: data.name, attendance: data.attendance, message: data.message });
          renderMessages(inv.messages);
        }
        $('rsvp-message').value = '';
      } catch (err) {
        errBox.textContent = err.message || 'Konfirmasi gagal dikirim. Coba lagi.';
        errBox.hidden = false;
      } finally {
        btn.disabled = false;
        btn.textContent = T.rsvpSend;
      }
    });
  }

  function setupMusic(inv) {
    if (!inv.music_path) return null;
    const audio = $('music');
    const btn = $('music-btn');
    audio.src = API.mediaUrl(inv.music_path);
    audio.volume = cfg.MUSIK.VOLUME;
    btn.hidden = false;

    const sync = () => {
      const playing = !audio.paused;
      btn.classList.toggle('is-playing', playing);
      btn.setAttribute('aria-label', playing ? 'Matikan musik' : 'Putar musik');
    };
    audio.addEventListener('play', sync);
    audio.addEventListener('pause', sync);
    btn.addEventListener('click', () => (audio.paused ? audio.play() : audio.pause()));

    // Tamu pindah aplikasi/tab atau mengunci HP → musik berhenti; kembali → lanjut lagi
    let resume = false;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { resume = !audio.paused; audio.pause(); }
      else if (resume) audio.play().catch(() => { /* browser menolak: tamu bisa menekan tombol */ });
    });
    return audio;
  }

  // ---------- Animasi & menu bawah ----------

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Elemen ber-atribut data-anim muncul (bergeser/membesar) saat terlihat di layar.
  // Elemen dalam satu bagian muncul bergantian, jaraknya 0,12 detik.
  // Perangkat yang meminta "kurangi gerakan" (mis. efek animasi Windows dimatikan,
  // mode hemat baterai di HP): isi tetap muncul perlahan, tapi tanpa bergeser.
  //
  // Dua tahap: prepareAnimations() menyembunyikan elemen sejak awal (masih tertutup
  // sampul), startAnimations() mulai mengamati setelah tombol buka ditekan. Kalau
  // keduanya dilakukan bersamaan, browser tidak sempat menggerakkan elemen.
  function prepareAnimations() {
    if (!('IntersectionObserver' in window)) return false;
    const main = $('main');
    for (const section of main.querySelectorAll('.section')) {
      section.querySelectorAll('[data-anim]').forEach((node, i) => {
        node.style.setProperty('--tunda', `${Math.min(i, 6) * 0.12}s`);
      });
    }
    main.classList.add('anim');
    if (reduceMotion) main.classList.add('anim--lembut');
    return true;
  }

  function startAnimations() {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('tampil');
        observer.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px -8% 0px' });
    $('main').querySelectorAll('[data-anim]').forEach((node) => observer.observe(node));
  }

  // Menu bawah: hanya bagian yang tampil; tombol bagian yang sedang dilihat diberi warna
  // Animasi gulir buatan sendiri: bergerak halus (pelan di awal & akhir).
  // Tidak memakai "smooth scroll" bawaan browser, karena itu mati kalau
  // efek animasi Windows/HP dimatikan → perpindahan jadi loncat (kaku).
  let meluncur = false;
  function glideTo(top) {
    const html = document.documentElement;
    const lama = Number(cfg.GULIR_LAMA) || 800;
    const awal = window.scrollY;
    const jarak = Math.max(0, Math.min(top, html.scrollHeight - window.innerHeight)) - awal;
    if (Math.abs(jarak) < 2) return;
    // selama meluncur, "berhenti di tiap bagian" dimatikan supaya tidak menarik balik
    html.style.scrollSnapType = 'none';
    html.style.scrollBehavior = 'auto';
    meluncur = true;
    const mulai = performance.now();
    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const langkah = (now) => {
      const t = Math.min(1, (now - mulai) / lama);
      window.scrollTo(0, awal + jarak * ease(t));
      if (t < 1) return requestAnimationFrame(langkah);
      requestAnimationFrame(() => {
        html.style.scrollSnapType = '';
        html.style.scrollBehavior = '';
        meluncur = false;
      });
    };
    requestAnimationFrame(langkah);
  }

  // Mode geser per layar (config.js → GULIR) untuk roda mouse / touchpad di PC:
  // sekali scroll langsung pindah satu bagian. Di HP, geser jari sudah diatur
  // CSS (scroll-snap). Bagian yang lebih tinggi dari layar digulir biasa dulu
  // sampai ujungnya, baru pindah ke bagian berikutnya.
  function setupPaging() {
    let jedaSampai = 0;   // selama animasi pindah, scroll berikutnya diabaikan
    window.addEventListener('wheel', (e) => {
      if (!document.documentElement.classList.contains('is-snap') || e.ctrlKey) return;
      if (Math.abs(e.deltaY) < 4 || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (meluncur || Date.now() < jedaSampai) { e.preventDefault(); return; }

      const parts = [...document.querySelectorAll('#main > section:not([hidden]), #main > footer')];
      const y = window.scrollY;
      const h = window.innerHeight;
      const i = parts.findIndex((p) => p.offsetTop + p.offsetHeight > y + 2);
      const now = parts[i];
      if (!now) return;
      const turun = e.deltaY > 0;

      // Masih ada isi bagian ini di luar layar → gulir biasa
      if (turun && now.offsetTop + now.offsetHeight > y + h + 2) return;
      if (!turun && y > now.offsetTop + 2) return;

      const next = parts[turun ? i + 1 : i - 1];
      if (!next) return;
      e.preventDefault();
      const top = turun ? next.offsetTop : Math.max(next.offsetTop, next.offsetTop + next.offsetHeight - h);
      glideTo(top);
      jedaSampai = Date.now() + (Number(cfg.GULIR_LAMA) || 800) + 150;
    }, { passive: false });
  }

  function setupNav() {
    const nav = $('navigasi');
    const links = [...nav.querySelectorAll('a')];
    for (const a of links) {
      const target = document.querySelector(a.getAttribute('href'));
      if (!target || target.hidden) { a.remove(); continue; }
      a.addEventListener('click', (e) => {
        e.preventDefault();
        glideTo(target.offsetTop);
      });
    }
    if (!('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        for (const a of nav.querySelectorAll('a')) {
          a.classList.toggle('is-aktif', a.getAttribute('href') === `#${entry.target.id}`);
        }
      }
    }, { rootMargin: '-45% 0px -50% 0px' });
    for (const a of nav.querySelectorAll('a')) observer.observe(document.querySelector(a.getAttribute('href')));
  }

  // ---------- Mulai ----------

  async function start() {
    let inv;
    try {
      inv = preview ? await API.getPreview(slug) : await API.getInvitation(slug);
    } catch (err) {
      console.error(err);
      showStatus(err.previewLogin ? err.message : T.loadError);
      return;
    }
    if (!inv) { showStatus(T.notFound); return; }

    inv.events = inv.events || [];
    inv.photos = inv.photos || [];
    inv.gifts = inv.gifts || [];
    inv.messages = inv.messages || [];

    const templateKey = chooseTemplate(inv);
    if (API.isDemoMode(slug)) { window.demoPhotos(inv, templateKey); window.demoEvents(inv, templateKey); }
    await loadTemplate(templateKey);

    renderCover(inv, cfg.TEMPLATES[templateKey]);
    renderHero(inv);
    renderQuote(cfg.TEMPLATES[templateKey].QUOTE);
    renderIntro(inv);
    renderCountdown(inv);
    renderEvents(inv);
    renderStory(inv);
    renderGallery(inv);
    renderGifts(inv);
    renderRsvp(inv);
    renderPromo();
    const audio = setupMusic(inv);

    if (API.isDemoMode(slug) || preview) {
      $('demo-notice').hidden = false;
      setText('demo-notice', preview ? T.previewNotice : T.demoNotice);
    }

    $('status').hidden = true;
    $('cover').hidden = false;
    $('main').hidden = false;

    // Mode geser per layar (config.js → GULIR); dipakai undangan.css
    // Menu bawah dimatikan (config.js → MENU_BAWAH): ruang untuk menu dipakai isi
    if (!cfg.MENU_BAWAH) document.documentElement.classList.add('tanpa-menu');

    if (cfg.GULIR !== 'bebas') {
      document.documentElement.classList.add('gulir-layar');
      setupPaging();
    }

    setupNav();
    const animated = prepareAnimations();

    const openCover = () => {
      stopSlides();
      $('cover').classList.add('is-open');
      document.body.classList.remove('is-locked');
      document.documentElement.classList.add('is-snap');
      if (cfg.MENU_BAWAH) $('navigasi').hidden = false;
      if (animated) startAnimations();   // dimulai sekarang, supaya animasi layar pertama terlihat
      setTimeout(() => { $('cover').hidden = true; }, 950);
      $('main').focus?.();
    };

    $('open-btn').addEventListener('click', () => {
      $('open-btn').disabled = true;
      // Musik harus dimulai langsung saat tombol ditekan, kalau tidak browser menolak
      if (audio) audio.play().catch(() => { /* browser menolak autoplay: biarkan */ });
      if (!$('cover').classList.contains('cover--amplop')) { openCover(); return; }
      // Amplop dibuka dulu (gerakannya di undangan.css), baru sampul bergeser
      $('cover').classList.add('is-dibuka');
      setTimeout(openCover, reduceMotion ? 900 : 2000);
    }, { once: true });
  }

  start();
})();
