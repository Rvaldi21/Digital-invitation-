// =====================================================================
// admin/tab-media.js — TAB "FOTO & MUSIK": foto sampul, foto tiap mempelai, galeri,
// foto penutup, musik.
// Foto dikompres otomatis (lihat gambar.js) lalu disimpan di Storage
// dengan pola <id-undangan>/..., sesuai aturan 04_storage.sql.
// =====================================================================

(function () {
  const cfg = window.APP_CONFIG;
  const { db, ui, gambar } = window.Admin;
  const { el } = ui;
  const A = cfg.ADMIN;

  function compressPhoto(file, small) {
    return gambar.compress(file, small
      ? { maxSize: A.PERSON_PHOTO_MAX_SIZE, targetKB: A.PERSON_PHOTO_TARGET_KB }
      : { maxSize: A.PHOTO_MAX_SIZE, targetKB: A.PHOTO_TARGET_KB });
  }

  // Upload file lalu simpan lokasinya ke database. Jika database menolak,
  // file yang baru di-upload dihapus lagi supaya tidak jadi sampah.
  async function uploadThenSave(path, blob, type, save) {
    await db.storage.upload(path, blob, type);
    try {
      return await save();
    } catch (err) {
      db.storage.forget(path);
      throw err;
    }
  }

  // ---------- Foto tunggal: sampul, mempelai & penutup ----------
  // opt: column (kolom di tabel invitations), title, hint, prefix (awal nama file),
  //      sql (file SQL yang menambah kolomnya), small (foto kecil: kompres lebih ringan),
  //      share (buat juga versi JPG untuk pratinjau link di WhatsApp)

  const sharePath = (path) => path && path.replace(/\.\w+$/, cfg.PRATINJAU_LINK.AKHIRAN);

  function singlePhotoSection(inv, opt) {
    const box = el('div', { class: 'stack' });
    const card = el('section', { class: 'card stack' },
      el('h2', { class: 'card-title' }, opt.title),
      el('p', { class: 'muted small' }, opt.hint),
      box,
    );

    // Kolom belum ada di database (SQL tambahan belum dijalankan)
    if (!(opt.column in inv)) {
      box.append(el('p', { class: 'small' },
        `Belum aktif. Jalankan file supabase/${opt.sql} di Supabase (SQL Editor → Run), lalu muat ulang.`));
      return card;
    }

    async function setPhoto(path) {
      const old = inv[opt.column];
      Object.assign(inv, await db.update('invitations', inv.id, { [opt.column]: path }));
      db.storage.forget(opt.share ? [old, sharePath(old)] : old);
      draw();
    }

    function draw() {
      const current = inv[opt.column];
      const remove = current && el('button', { class: 'btn btn--ghost btn--danger-text', type: 'button' }, 'Hapus');
      if (remove) remove.addEventListener('click', async () => {
        if (!await ui.confirmBox(`Hapus ${opt.title.toLowerCase()}?`)) return;
        await ui.busy(remove, 'Menghapus…', async () => { await setPhoto(null); ui.toast(`${opt.title} dihapus.`); });
      });

      const picker = ui.filePicker(current ? 'Ganti foto' : 'Pilih foto', 'image/*', async ([file], label) => {
        label('Mengompres…');
        const img = await compressPhoto(file, opt.small);
        label('Mengunggah…');
        const path = `${inv.id}/${opt.prefix}-${ui.uniqueName()}.${img.ext}`;
        await uploadThenSave(path, img.blob, img.type, () => setPhoto(path));
        // Gagal di sini tidak membatalkan foto: pratinjau link memakai foto aslinya
        if (opt.share) {
          try {
            await db.storage.upload(sharePath(path), await gambar.shareImage(img.blob), 'image/jpeg');
          } catch (err) { console.warn('Gambar pratinjau link gagal dibuat:', err); }
        }
        ui.toast(`${opt.title} disimpan (${ui.kb(img.blob.size)}).`);
      });

      box.replaceChildren(
        current
          ? el('img', { class: opt.small ? 'person-preview' : 'cover-preview', src: API.mediaUrl(current), alt: opt.title })
          : el('p', { class: 'muted' }, `Belum ada ${opt.title.toLowerCase()}.`),
        el('div', { class: 'actions' }, remove, picker),
      );
    }

    draw();
    return card;
  }

  // ---------- Galeri ----------

  async function gallerySection(inv) {
    const photos = await db.select('invitation_photos',
      `select=*&invitation_id=eq.${inv.id}&order=sort_order,created_at`);
    const grid = el('ul', { class: 'photo-grid' });
    const count = el('p', { class: 'muted small' });

    // Simpan urutan baru: hanya foto yang nomor urutnya berubah yang dikirim
    async function saveOrder() {
      await Promise.all(photos.map((p, i) => {
        if (p.sort_order === i) return null;
        p.sort_order = i;
        return db.update('invitation_photos', p.id, { sort_order: i });
      }));
    }

    function tool(label, text, onClick, extraClass) {
      const b = el('button', { class: `icon-btn ${extraClass || ''}`, type: 'button', 'aria-label': label, title: label }, text);
      b.addEventListener('click', () => ui.busy(b, null, onClick));
      return b;
    }

    function item(p, i) {
      const move = (dir) => async () => {
        [photos[i], photos[i + dir]] = [photos[i + dir], photos[i]];
        draw();
        await saveOrder();
      };
      const remove = async () => {
        if (!await ui.confirmBox('Hapus foto ini dari galeri?')) return;
        await db.remove('invitation_photos', p.id);
        db.storage.forget(p.storage_path);
        photos.splice(photos.indexOf(p), 1);
        draw();
        ui.toast('Foto dihapus.');
      };
      const prev = tool('Geser ke depan', '←', move(-1));
      const next = tool('Geser ke belakang', '→', move(1));
      prev.disabled = i === 0;
      next.disabled = i === photos.length - 1;
      return el('li', { class: 'photo' },
        el('img', { src: API.mediaUrl(p.storage_path), alt: `Foto ${i + 1}`, loading: 'lazy', decoding: 'async' }),
        el('div', { class: 'photo__tools' }, prev, next, tool('Hapus foto', '✕', remove, 'icon-btn--danger')),
      );
    }

    function draw() {
      grid.replaceChildren(...photos.map(item));
      count.textContent = photos.length
        ? `${photos.length} foto. Disarankan 6–12 foto supaya undangan tetap ringan.`
        : 'Belum ada foto. Disarankan 6–12 foto.';
    }

    const picker = ui.filePicker('+ Tambah foto', 'image/*', async (files, label) => {
      let done = 0;
      for (const file of files) {
        label(`Mengunggah ${done + 1} dari ${files.length}…`);
        const img = await compressPhoto(file);
        const path = `${inv.id}/galeri/${ui.uniqueName()}.${img.ext}`;
        const order = photos.length ? Math.max(...photos.map((p) => p.sort_order)) + 1 : 0;
        const row = await uploadThenSave(path, img.blob, img.type, () =>
          db.insert('invitation_photos', { invitation_id: inv.id, storage_path: path, sort_order: order }));
        photos.push(row);
        done++;
        draw();
      }
      ui.toast(`${done} foto ditambahkan.`);
    }, { multiple: true });

    draw();
    return el('section', { class: 'card stack' },
      el('h2', { class: 'card-title' }, 'Galeri'),
      count,
      grid,
      picker,
    );
  }

  // ---------- Musik ----------

  // Musik bawaan (config.js → MUSIK) disimpan sebagai /assets/musik/<nama>.mp3,
  // jadi tidak memakai kuota Supabase. Lagu sendiri di-upload ke Storage.
  const builtin = (name) => `/assets/musik/${name}.mp3`;
  const isBuiltin = (path) => !!path && path.startsWith('/assets/');

  function musicSection(inv) {
    const box = el('div', { class: 'stack' });

    async function setMusic(path) {
      const old = inv.music_path;
      Object.assign(inv, await db.update('invitations', inv.id, { music_path: path }));
      if (!isBuiltin(old)) db.storage.forget(old);
      draw();
    }

    // Satu pemutar dipakai bersama: mencoba lagu lain menghentikan lagu sebelumnya
    const player = el('audio', { preload: 'none', loop: true });
    const list = el('ul', { class: 'musik' });

    function row(name, [title, hint]) {
      const path = builtin(name);
      const used = inv.music_path === path;
      const play = el('button', { class: 'musik__putar', type: 'button', 'aria-label': `Dengarkan ${title}` }, '▶');
      play.addEventListener('click', () => {
        if (player.dataset.name === name && !player.paused) { player.pause(); return; }
        player.dataset.name = name;
        player.src = path;
        player.play().catch(() => { if (player.error) ui.toast('Musik gagal diputar.'); });
      });
      const pick = el('button', { class: `btn ${used ? 'btn--ghost' : ''}`, type: 'button' }, used ? 'Dipakai' : 'Pakai');
      pick.disabled = used;
      pick.addEventListener('click', () => ui.busy(pick, null, async () => {
        await setMusic(path);
        ui.toast(`Musik "${title}" dipakai.`);
      }));
      const li = el('li', { class: `musik__baris ${used ? 'is-dipakai' : ''}` },
        play,
        el('div', { class: 'musik__nama' },
          el('strong', {}, title),
          el('span', { class: 'muted small' }, name === inv.template ? `${hint}. Cocok dengan template ini` : hint)),
        pick);
      li.dataset.name = name;
      return li;
    }

    function syncList() {
      for (const li of list.children) {
        const on = li.dataset.name === player.dataset.name && !player.paused;
        const b = li.querySelector('.musik__putar');
        b.textContent = on ? '❚❚' : '▶';
        b.setAttribute('aria-pressed', String(on));
      }
    }
    player.addEventListener('play', syncList);
    player.addEventListener('pause', syncList);

    function draw() {
      const remove = inv.music_path && el('button', { class: 'btn btn--ghost btn--danger-text', type: 'button' }, 'Hapus');
      if (remove) remove.addEventListener('click', async () => {
        if (!await ui.confirmBox('Hapus musik?')) return;
        await ui.busy(remove, 'Menghapus…', async () => { await setMusic(null); ui.toast('Musik dihapus.'); });
      });

      const picker = ui.filePicker('Upload MP3 sendiri', 'audio/mpeg,.mp3', async ([file], label) => {
        const isMp3 = file.type === 'audio/mpeg' || file.type === 'audio/mp3' || /\.mp3$/i.test(file.name);
        if (!isMp3) throw new Error('Pilih file MP3.');
        if (file.size > A.MUSIC_MAX_MB * 1024 * 1024) {
          throw new Error(`Ukuran musik maksimal ${A.MUSIC_MAX_MB} MB. Potong lagunya jadi lebih pendek.`);
        }
        label('Mengunggah…');
        const path = `${inv.id}/musik-${ui.uniqueName()}.mp3`;
        await uploadThenSave(path, file, 'audio/mpeg', () => setMusic(path));
        ui.toast('Musik disimpan.');
      });

      box.replaceChildren(
        inv.music_path && !isBuiltin(inv.music_path)
          ? el('audio', { controls: true, preload: 'none', src: API.mediaUrl(inv.music_path) })
          : el('p', { class: 'muted' }, inv.music_path
            ? `Dipakai: ${titleOf(inv.music_path)} (musik bawaan).`
            : 'Belum ada musik. Undangan tampil tanpa suara.'),
        el('div', { class: 'actions' }, remove, picker),
      );

      // Musik yang cocok dengan template ditaruh paling atas
      const names = Object.keys(cfg.MUSIK.DAFTAR);
      names.sort((a, b) => (b === inv.template) - (a === inv.template));
      list.replaceChildren(...names.map((n) => row(n, cfg.MUSIK.DAFTAR[n])));
      syncList();
    }

    function titleOf(path) {
      const name = Object.keys(cfg.MUSIK.DAFTAR).find((n) => builtin(n) === path);
      return name ? cfg.MUSIK.DAFTAR[name][0] : path;
    }

    draw();
    return el('section', { class: 'card stack' },
      el('h2', { class: 'card-title' }, 'Musik'),
      el('p', { class: 'muted small' },
        'Pilih musik bawaan (bebas hak cipta, tidak memakai kuota) atau upload lagu sendiri: '
        + `MP3, maksimal ${A.MUSIC_MAX_MB} MB, sebaiknya 1–2 menit (±2 MB).`),
      box,
      list,
      player,
    );
  }

  window.Admin.tabs.media = async function (inv, body) {
    body.append(
      singlePhotoSection(inv, {
        column: 'cover_photo_path', title: 'Foto sampul', prefix: 'sampul', share: true,
        hint: 'Tampil di layar pembuka undangan dan di pratinjau link WhatsApp. Foto tegak (portrait) paling bagus.',
      }),
      singlePhotoSection(inv, {
        column: 'groom_photo_path', title: 'Foto mempelai pria', prefix: 'pria', small: true,
        sql: '08_foto_mempelai.sql',
        hint: 'Tampil di atas nama mempelai pria. Pilih foto dengan wajah di tengah; pinggirnya dipotong.',
      }),
      singlePhotoSection(inv, {
        column: 'bride_photo_path', title: 'Foto mempelai wanita', prefix: 'wanita', small: true,
        sql: '08_foto_mempelai.sql',
        hint: 'Tampil di atas nama mempelai wanita. Pilih foto dengan wajah di tengah; pinggirnya dipotong.',
      }),
      await gallerySection(inv),
      singlePhotoSection(inv, {
        column: 'closing_photo_path', title: 'Foto penutup', prefix: 'penutup',
        sql: '06_cerita_foto_penutup.sql',
        hint: 'Foto mempelai di layar terima kasih (paling bawah). Foto tegak paling bagus.',
      }),
      musicSection(inv),
    );
  };
})();
