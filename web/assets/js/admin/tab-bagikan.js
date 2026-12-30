// =====================================================================
// admin/tab-bagikan.js — TAB "BAGIKAN": buat link per nama tamu
// + pesan WhatsApp siap kirim. Teks pesan diatur di config.js →
// ADMIN.SHARE_MESSAGE. Daftar nama diingat di browser ini saja.
// =====================================================================

(function () {
  const cfg = window.APP_CONFIG;
  const { ui } = window.Admin;
  const { el, field } = ui;

  window.Admin.tabs.bagikan = function (inv, body) {
    const storeKey = `undangan-admin-tamu-${inv.id}`;
    // Nama yang sudah dikirimi, supaya tahu harus lanjut dari mana (diingat di browser ini)
    const sentKey = `undangan-admin-terkirim-${inv.id}`;
    const sent = new Set((() => { try { return JSON.parse(localStorage.getItem(sentKey)) || []; } catch { return []; } })());
    function markSent(name, on) {
      if (on) sent.add(name); else sent.delete(name);
      try { localStorage.setItem(sentKey, JSON.stringify([...sent])); } catch { /* tidak apa-apa */ }
      draw();
    }
    const couple = `${ui.callName(inv.groom_nickname, inv.groom_name)} & ${ui.callName(inv.bride_nickname, inv.bride_name)}`;

    const names = el('textarea', {
      rows: 6,
      placeholder: 'Budi Santoso\nKeluarga Bapak Ahmad\nRina & pasangan',
      value: (() => { try { return localStorage.getItem(storeKey) || ''; } catch { return ''; } })(),
    });
    const out = el('ul', { class: 'share-list' });
    const summary = el('div', { class: 'actions actions--split' });

    function message(name, link) {
      return cfg.ADMIN.SHARE_MESSAGE
        .replaceAll('{nama}', name || cfg.TEXT.coverDefaultGuest)
        .replaceAll('{mempelai}', couple)
        .replaceAll('{link}', link);
    }

    function copyButton(label, text, done) {
      const b = el('button', { class: 'btn btn--ghost btn--sm', type: 'button' }, label);
      b.addEventListener('click', () => ui.copyText(text).then(() => ui.toast(done)));
      return b;
    }

    function row(name) {
      const link = ui.publicLink(inv.slug, name);
      const text = message(name, link);
      const isSent = name && sent.has(name);
      const wa = el('a', {
        class: isSent ? 'btn btn--sm btn--ghost' : 'btn btn--sm btn--wa',
        href: `https://wa.me/?text=${encodeURIComponent(text)}`,
        target: '_blank',
        rel: 'noopener noreferrer',
      }, isSent ? 'Kirim lagi' : 'Kirim WA');
      // Ditunda sebentar: daftar digambar ulang setelah WhatsApp sempat terbuka
      if (name) wa.addEventListener('click', () => setTimeout(() => markSent(name, true), 300));
      const tick = name && el('input', { type: 'checkbox', checked: isSent });
      if (tick) tick.addEventListener('change', () => markSent(name, tick.checked));
      return el('li', { class: isSent ? 'share is-terkirim' : 'share' },
        el('div', { class: 'share__head' },
          el('strong', {}, name || 'Link umum (tanpa nama)'),
          tick && ui.checkbox('Terkirim', tick),
        ),
        el('p', { class: 'share__link' }, link),
        el('div', { class: 'actions' },
          wa,
          copyButton('Salin pesan', text, 'Pesan disalin.'),
          copyButton('Salin link', link, 'Link disalin.'),
        ),
      );
    }

    function draw() {
      const list = [...new Set(names.value.split('\n')
        .map((s) => s.trim().replace(/\s+/g, ' ').slice(0, 100))
        .filter(Boolean))];
      const n = list.filter((x) => sent.has(x)).length;
      summary.hidden = !list.length;
      summary.replaceChildren(
        el('p', {}, el('strong', {}, `${n} dari ${list.length}`), ' tamu sudah dikirimi'),
        copyButton('Salin semua link', list.map((x) => `${x}\n${ui.publicLink(inv.slug, x)}`).join('\n\n'), `${list.length} link disalin.`),
      );
      out.replaceChildren(...(list.length ? list : ['']).map(row));
      try { localStorage.setItem(storeKey, names.value); } catch { /* tidak apa-apa */ }
    }

    names.addEventListener('input', draw);
    draw();

    if (inv.status !== 'published') {
      body.append(el('p', { class: 'form-msg form-msg--warn' },
        'Undangan masih belum terbit. Tamu baru bisa membuka link setelah Anda menekan "Terbitkan".'));
    }
    body.append(
      el('div', { class: 'card stack' },
        field('Nama tamu (satu nama per baris)', names,
          'Link dan pesan WhatsApp dibuat otomatis untuk tiap nama.'),
      ),
      summary,
      out,
      el('p', { class: 'muted small' }, 'Teks pesan bisa diubah di config.js → ADMIN.SHARE_MESSAGE.'),
    );
  };
})();
