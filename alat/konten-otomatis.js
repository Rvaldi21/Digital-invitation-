// =====================================================================
// konten-otomatis.js — MESIN KONTEN INSTAGRAM & TIKTOK
// Menyusun kalender, gambar, video, dan keterangan dari promosi/bank-konten.js.
//
// Pertama kali : cd alat && npm install
// Pakai        : node alat/konten-otomatis.js 2027-01-04 4      (Senin pertama, jumlah minggu)
//   --daftar     hanya tampilkan kalender, tidak membuat gambar/video
//   --teks       hanya menulis ulang keterangan.txt (gambar/video tetap)
//   --hanya=…    hanya item yang namanya mengandung teks ini, mis. --hanya=tiktok
//
// Hasil: promosi/jadwal/<tanggal>-<ke>-<nama>/ berisi gambar/video + keterangan.txt,
// dan promosi/jadwal/KALENDER.md. Folder itu tidak masuk GitHub (bisa dibuat ulang).
// Butuh Chrome; video butuh ffmpeg (atau: pip install imageio-ffmpeg).
// =====================================================================
const fs = require('fs');
const path = require('path');
const http = require('http');
const { execFileSync } = require('child_process');

const AKAR = path.join(__dirname, '..');
const BANK = require('../promosi/bank-konten.js');
const WEB = path.join(AKAR, 'web');
const KE = path.join(AKAR, 'promosi', 'jadwal');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const SEHARI = 864e5;

// Nama template diambil dari config.js supaya selalu sama dengan di situs
const window = {};
new Function('window', fs.readFileSync(path.join(WEB, 'assets/js/config.js'), 'utf8'))(window);
const label = (t) => window.APP_CONFIG.TEMPLATES[t].label.replace(/ \(.*/, '');

// ---------- Kalender ----------
function susunKalender(mulai, minggu) {
  const awal = Date.parse(mulai + 'T00:00:00Z');
  if (new Date(awal).getUTCDay() !== 1) throw new Error(`${mulai} bukan hari Senin`);
  const ke0 = Math.round((awal - Date.parse(BANK.MULAI + 'T00:00:00Z')) / (7 * SEHARI));
  if (ke0 < 0) throw new Error(`Kalender dimulai ${BANK.MULAI}`);
  const hasil = [];
  for (let m = 0; m < minggu; m++) {
    const urut = {};
    for (const j of BANK.JADWAL) {
      const perMinggu = BANK.JADWAL.filter((x) => x.isi === j.isi).length;
      const n = (ke0 + m) * perMinggu + (urut[j.isi] = (urut[j.isi] ?? -1) + 1);
      const ide = BANK[j.isi][n % BANK[j.isi].length];
      const tgl = new Date(awal + (m * 7 + j.hari - 1) * SEHARI).toISOString().slice(0, 10);
      const nama = ide.t || (ide.a ? `${ide.a}-${ide.b}` : ide.judul.toLowerCase().replace(/[^a-z0-9]+/g, '-').split('-').slice(0, 4).join('-'));
      hasil.push({ ...j, tgl, ide, waktu: new Date(`${tgl}T${j.jam}:00+07:00`), id: `${tgl}-${j.ke}-${nama}` });
    }
  }
  return hasil;
}

function keterangan({ isi, ide }) {
  const baris = {
    DESAIN: () => [`${ide.judul}.`, ide.teks, `Desain ${label(ide.t)}, satu dari 15 desain Bebarengan. Nama di gambar hanya contoh.`],
    TIPS: () => [ide.judul, ide.langkah.map(([j, t], i) => `${i + 1}. ${j}: ${t}`).join('\n'), ide.teks],
    PILIH: () => [ide.judul, ide.teks, `Tulis pilihan kalian di komentar: ${label(ide.a)} atau ${label(ide.b)}?`],
    VIDEO: () => [`${ide.judul}. ${ide.teks}`],
  }[isi]();
  return [...baris, isi === 'VIDEO' ? BANK.AJAKAN_TIKTOK : BANK.AJAKAN, `${BANK.TAGAR}${ide.tagar ? ' ' + ide.tagar : ''}`].join(isi === 'VIDEO' ? ' ' : '\n\n');
}

// ---------- Server kecil untuk membuka situs ----------
const JENIS = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', svg: 'image/svg+xml', jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', mp3: 'audio/mpeg' };
const nyalakan = () => new Promise((ok) => {
  const s = http.createServer((q, r) => {
    let f = path.join(WEB, decodeURIComponent(q.url.split('?')[0]));
    if (!f.startsWith(WEB)) { r.writeHead(403); return r.end(); }
    if (f.endsWith(path.sep)) f += 'index.html';
    fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': JENIS[f.split('.').pop()] || 'application/octet-stream' }); r.end(d); });
  }).listen(0, '127.0.0.1', () => ok(s));
});

// ---------- Foto layar undangan contoh ----------
const BAGIAN = { pembuka: '#s-pembuka', mempelai: '#s-mempelai', hitung: '#countdown-section', acara: '#events-section', galeri: '#gallery-section', amplop: '#gift-section', rsvp: '#rsvp-section' };
const TAMU = { taman: 'Kak Dinda', sakura: 'Teman-teman XII IPA 2' };
const alamat = (asal, t) => `${asal}/undangan/?u=demo&t=${t}&to=${encodeURIComponent(TAMU[t] || 'Bapak Budi & Keluarga')}`;

async function fotoLayar(b, asal, butuh) {
  const foto = {};
  const daftar = [...butuh.entries()];
  const ambil = async ([t, bagian]) => {
    const p = await b.newPage({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
    await p.goto(alamat(asal, t), { waitUntil: 'networkidle' });
    await p.waitForTimeout(2500);
    const jepret = async (nama) => { foto[`${t}/${nama}`] = 'data:image/jpeg;base64,' + (await p.screenshot({ type: 'jpeg', quality: 92 })).toString('base64'); };
    if (bagian.has('sampul')) await jepret('sampul');
    await p.click('#cover button');
    await p.waitForTimeout(1800);
    await p.addStyleTag({ content: '#demo-notice,.music-btn{visibility:hidden!important}' });
    for (const x of bagian) {
      if (x === 'sampul') continue;
      await p.evaluate((s) => document.querySelector(s).scrollIntoView({ behavior: 'instant', block: 'start' }), BAGIAN[x]);
      await p.waitForTimeout(2200);
      await jepret(x);
    }
    await p.close();
  };
  for (let i = 0; i < daftar.length; i += 4) await Promise.all(daftar.slice(i, i + 4).map(ambil));
  return foto;
}

// ---------- Gambar Instagram 1080×1350 ----------
const HURUF = "@import url('https://fonts.googleapis.com/css2?family=Instrument+Serif&family=Plus+Jakarta+Sans:wght@500;600&display=swap');*{box-sizing:border-box;margin:0}";
const gaya = (asal) => `${HURUF}
body{width:1080px;height:1350px;overflow:hidden;position:relative;color:#F7F1E3;font:500 38px/1.42 'Plus Jakarta Sans';
 background:linear-gradient(rgba(31,42,68,.9),rgba(31,42,68,.9)),url(${asal}/assets/hiasan/klasik-kain-nila.webp) center/300px,#1F2A44}
body.terang{color:#1F2A44;background:#F3EEE2}
h1{font:400 108px/1 'Instrument Serif';letter-spacing:-.01em;text-wrap:balance}
p{text-wrap:pretty}
.isi{position:absolute;left:84px;right:84px;top:76px}
.isi p{margin-top:24px}
.hp{position:absolute;border-radius:52px;border:12px solid #0E1424;box-shadow:0 0 0 2px #B08D57,0 40px 80px rgba(0,0,0,.4);overflow:hidden;background:#0E1424}
.hp img{display:block;width:100%}
.merek{position:absolute;left:84px;bottom:56px;display:flex;align-items:center;gap:18px;font:400 46px/1 'Instrument Serif'}
.merek img{width:58px;height:58px;border-radius:13px}`;

const aman = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const hp = (foto, kunci, lebar, css) => `<div class="hp" style="width:${lebar}px;${css}"><img src="${foto[kunci]}"></div>`;

function slideInstagram({ isi, ide }, foto, asal) {
  const merek = `<div class="merek"><img src="${asal}/favicon.svg">Bebarengan</div>`;
  const teksHp = (judul, teks, kunci) => `<div class="isi"><h1>${aman(judul)}</h1><p>${aman(teks)}</p></div>${hp(foto, kunci, 560, 'left:260px;top:430px')}`;
  const sampulTips = (judul, kunci) => `<div style="position:absolute;left:84px;top:150px;width:440px"><h1 style="font-size:96px">${aman(judul)}</h1></div>${hp(foto, kunci, 480, 'right:64px;top:180px')}${merek}`;
  if (isi === 'DESAIN') return [
    [`${hp(foto, `${ide.t}/sampul`, 480, 'right:64px;top:180px')}<div style="position:absolute;left:84px;top:150px;width:430px"><h1 style="font-size:94px">${aman(ide.judul)}</h1></div>${merek}`, ''],
    [teksHp('Setelah dibuka', 'Foto, nama, dan tanggal kalian langsung terlihat.', `${ide.t}/pembuka`), 'terang'],
    [teksHp('Jadwal dan lokasi', 'Tamu menekan satu tombol untuk membuka petunjuk arah.', `${ide.t}/acara`), ''],
    [teksHp('Amplop digital', 'Kartu rekening mengikuti desain undangannya.', `${ide.t}/amplop`), 'terang'],
  ];
  if (isi === 'TIPS') return [
    [sampulTips(ide.judul, `${ide.gambar[1]}/${ide.gambar[0]}`), 'terang'],
    ...ide.langkah.map(([j, t, bagian, tpl], i) => [teksHp(j, t, `${tpl}/${bagian}`), i % 2 ? 'terang' : '']),
  ];
  return [
    [`<div class="isi" style="text-align:center"><h1>${aman(ide.judul)}</h1></div>${hp(foto, `${ide.a}/sampul`, 430, 'left:84px;top:350px')}${hp(foto, `${ide.b}/sampul`, 430, 'right:84px;top:350px')}`, ''],
    ...[ide.a, ide.b].map((t) => [`<div class="isi" style="text-align:center"><h1>${aman(label(t))}</h1></div>${hp(foto, `${t}/pembuka`, 540, 'left:270px;top:240px')}`, 'terang']),
  ];
}

// ---------- Video TikTok 1080×1920 ----------
function cariFfmpeg() {
  try { execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' }); return 'ffmpeg'; } catch { /* coba lewat Python */ }
  return execFileSync('python', ['-c', 'import imageio_ffmpeg as i;print(i.get_ffmpeg_exe())']).toString().trim();
}

async function rekam(b, asal, t, map) {
  const p = await b.newPage({ viewport: { width: 432, height: 768 }, deviceScaleFactor: 1.625, reducedMotion: 'no-preference' });
  await p.goto(alamat(asal, t), { waitUntil: 'networkidle' });
  await p.waitForTimeout(3000);
  await p.addStyleTag({ content: '#demo-notice{visibility:hidden!important}' });
  const c = await p.context().newCDPSession(p);
  const bingkai = [];
  c.on('Page.screencastFrame', (e) => {
    const f = path.join(map, String(bingkai.length).padStart(5, '0') + '.jpg').replace(/\\/g, '/');
    fs.writeFileSync(f, Buffer.from(e.data, 'base64'));
    bingkai.push([f, e.metadata.timestamp]);
    c.send('Page.screencastFrameAck', { sessionId: e.sessionId }).catch(() => {});
  });
  await c.send('Page.startScreencast', { format: 'jpeg', quality: 90, maxWidth: 702, maxHeight: 1248 });
  const mulai = Date.now() / 1000;
  await p.waitForTimeout(1300);
  await p.click('#cover button');
  await p.waitForTimeout(3000);
  await p.mouse.move(200, 400);
  for (const s of ['#s-mempelai', '#countdown-section', '#events-section']) {
    // Geser per layar sampai bagian ini terlihat (bagian tinggi perlu beberapa kali)
    for (let i = 0; i < 6; i++) {
      if (await p.evaluate((q) => Math.abs(document.querySelector(q).getBoundingClientRect().top) < 60, s)) break;
      await p.mouse.wheel(0, 300);
      await p.waitForTimeout(1000);
    }
    await p.waitForTimeout(1300);
  }
  const selesai = Date.now() / 1000;
  await c.send('Page.stopScreencast');
  await p.close();
  // Jeda tanpa perubahan gambar tidak menghasilkan bingkai → lama tiap bingkai ditulis
  let daftar = '';
  bingkai.forEach(([f, w], i) => {
    const berikut = i + 1 < bingkai.length ? bingkai[i + 1][1] : Math.max(selesai, w + 0.05);
    daftar += `file '${f}'\nduration ${Math.max(0.001, berikut - (i ? w : Math.min(w, mulai))).toFixed(4)}\n`;
  });
  daftar += `file '${bingkai[bingkai.length - 1][0]}'\n`;
  fs.writeFileSync(path.join(map, 'daftar.txt'), daftar);
  return Math.min(16, selesai - mulai);
}

async function videoTiktok(b, asal, item, map, ff) {
  const { ide } = item;
  const kerja = path.join(map, 'kerja');
  fs.mkdirSync(kerja, { recursive: true });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const dasar = `<style>${HURUF}body{width:1080px;height:1920px;overflow:hidden;position:relative;color:#F7F1E3;font:500 42px/1.4 'Plus Jakarta Sans'}h1{font:400 96px/1.02 'Instrument Serif';text-wrap:balance}</style>`;
  const simpan = async (isi, nama) => {
    await p.setContent(dasar + isi, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(kerja, nama), omitBackground: true });
  };
  // Judul diletakkan di bawah menu TikTok, sisi kanan dikosongkan untuk tombol suka/komentar
  await simpan(`<div style="position:absolute;left:150px;top:440px;width:700px;height:1244px;border-radius:54px;box-shadow:0 0 0 3000px #1F2A44"></div>
    <div style="position:absolute;left:136px;top:426px;width:728px;height:1272px;border-radius:66px;border:14px solid #0E1424;outline:3px solid #B08D57"></div>
    <h1 style="position:absolute;left:136px;top:205px;width:800px">${aman(ide.judul)}</h1>`, 'bingkai.png');
  await simpan(`<body style="background:linear-gradient(rgba(31,42,68,.86),rgba(31,42,68,.86)),url(${asal}/assets/hiasan/klasik-kain-nila.webp) center/320px"><div style="position:absolute;left:136px;top:560px;width:800px">
    <img src="${asal}/favicon.svg" style="width:130px;border-radius:29px"><h1 style="font-size:150px;margin:44px 0 30px">Bebarengan</h1><p>Undangan digital mulai Rp49.000.<br>Setiap tamu disapa dengan namanya.</p>
    <p style="margin-top:60px;font-size:50px;font-weight:600;color:#D9B678">Instagram @${BANK.AKUN_INSTAGRAM}</p></div>`, 'akhir.png');
  await p.close();

  const lama = await rekam(b, asal, ide.t, kerja);
  const total = lama + 2.7;
  const di = (f) => path.join(kerja, f);
  execFileSync(ff, ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', di('daftar.txt'), '-loop', '1', '-i', di('bingkai.png'), '-loop', '1', '-t', '3', '-i', di('akhir.png'),
    '-i', path.join(WEB, 'assets/musik', ide.t + '.mp3'), '-filter_complex',
    `[0:v]fps=30,scale=700:1244:out_range=tv,pad=1080:1920:150:440,trim=0:${lama.toFixed(2)},setpts=PTS-STARTPTS[a];[a][1:v]overlay=0:0:shortest=1,format=yuv420p,fps=30[v1];` +
    `[2:v]scale=out_range=tv,format=yuv420p,fps=30[v2];[v1][v2]xfade=duration=0.3:offset=${(lama - 0.35).toFixed(2)}[v];` +
    `[3:a]atrim=0:${total.toFixed(2)},afade=t=out:st=${(total - 1.4).toFixed(2)}:d=1.4[m]`,
    '-map', '[v]', '-map', '[m]', '-t', total.toFixed(2), '-color_range', 'tv', '-c:v', 'libx264', '-crf', '20', '-preset', 'fast', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', path.join(map, 'video.mp4')]);
  fs.rmSync(kerja, { recursive: true, force: true });
}

// ---------- Jalankan ----------
(async () => {
  const arg = process.argv.slice(2);
  const [mulai = BANK.MULAI, minggu = '4'] = arg.filter((x) => !x.startsWith('--'));
  const hanya = (arg.find((x) => x.startsWith('--hanya=')) || '').slice(8);
  const semua = susunKalender(mulai, Number(minggu));
  for (const k of semua) if (/(?:\+?62|0)8\d[\d\s-]{7,}/.test(keterangan(k))) throw new Error(`Ada nomor HP di ${k.id}`);

  const lokal = (d) => d.toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const kalender = ['# Kalender konten Bebarengan', '', `| Hari | Tanggal | Jam WIB | Di komputer ini | Ke | Isi | Folder |`, '|---|---|---|---|---|---|---|',
    ...semua.map((k) => `| ${HARI[new Date(k.tgl).getUTCDay()]} | ${k.tgl} | ${k.jam} | ${lokal(k.waktu)} | ${k.ke} | ${k.ide.judul} | ${k.id} |`), ''].join('\n');
  console.log(kalender);
  if (arg.includes('--daftar')) return;

  fs.mkdirSync(KE, { recursive: true });
  fs.writeFileSync(path.join(KE, 'KALENDER.md'), kalender);
  const kerja = semua.filter((k) => k.id.includes(hanya));
  const ig = kerja.filter((k) => k.ke === 'instagram');
  const tt = kerja.filter((k) => k.ke === 'tiktok');

  if (arg.includes('--teks')) {
    for (const k of kerja) {
      fs.mkdirSync(path.join(KE, k.id), { recursive: true });
      fs.writeFileSync(path.join(KE, k.id, 'keterangan.txt'), keterangan(k));
    }
    return;
  }

  const { chromium } = require('playwright-core');
  const s = await nyalakan();
  const asal = `http://127.0.0.1:${s.address().port}`;
  const b = await chromium.launch({ executablePath: CHROME });
  try {
    for (const k of kerja) {
      const map = path.join(KE, k.id);
      fs.rmSync(map, { recursive: true, force: true });
      fs.mkdirSync(map, { recursive: true });
      fs.writeFileSync(path.join(map, 'keterangan.txt'), keterangan(k));
    }
    if (ig.length) {
      const butuh = new Map();
      const perlu = (t, x) => butuh.set(t, (butuh.get(t) || new Set()).add(x));
      for (const { isi, ide } of ig) {
        if (isi === 'DESAIN') ['sampul', 'pembuka', 'acara', 'amplop'].forEach((x) => perlu(ide.t, x));
        if (isi === 'TIPS') { perlu(ide.gambar[1], ide.gambar[0]); ide.langkah.forEach((l) => perlu(l[3], l[2])); }
        if (isi === 'PILIH') [ide.a, ide.b].forEach((t) => { perlu(t, 'sampul'); perlu(t, 'pembuka'); });
      }
      const foto = await fotoLayar(b, asal, butuh);
      const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
      for (const k of ig) {
        const slide = slideInstagram(k, foto, asal);
        for (let i = 0; i < slide.length; i++) {
          await p.setContent(`<style>${gaya(asal)}</style><body class="${slide[i][1]}">${slide[i][0]}</body>`, { waitUntil: 'networkidle' });
          await p.evaluate(() => document.fonts.ready);
          await p.screenshot({ path: path.join(KE, k.id, `${i + 1}.jpg`), type: 'jpeg', quality: 90 });
        }
        console.log('jadi', k.id, slide.length, 'gambar');
      }
    }
    const ff = tt.length && cariFfmpeg();
    for (const k of tt) {
      await videoTiktok(b, asal, k, path.join(KE, k.id), ff);
      console.log('jadi', k.id);
    }
  } finally {
    await b.close();
    s.close();
  }
})().catch((e) => { console.error(e.message); process.exit(1); });
