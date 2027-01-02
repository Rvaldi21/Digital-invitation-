// Pembuat gambar konten Instagram (1080×1350) → promosi/instagram/
// Jalankan: node alat/konten-instagram.js http://localhost:8000  (situs lokal harus menyala; butuh playwright-core + Chrome)
const { chromium } = require('playwright-core');
const path = require('path');
const ASAL = process.argv[2] || 'http://localhost:8000';
const KE = path.join(__dirname, '..', 'promosi', 'instagram');
const TAMU = 'Bapak Budi & Keluarga';
const TPL = [   // urutan slide: [template, nama, keterangan]
  ['jawa', 'Adat Jawa', 'Panggung wayang dengan gunungan dan batik parang'],
  ['keraton', 'Keraton', 'Hitam dan emas, gapura ukir dengan roncean melati'],
  ['minang', 'Adat Minang', 'Rumah gadang, marawa, dan songket'],
  ['bali', 'Adat Bali', 'Candi bentar yang terbuka saat undangan dibuka'],
  ['batak', 'Adat Batak', 'Rumah Bolon di tepi Danau Toba dan kain ulos'],
  ['islami', 'Islami', 'Mihrab emas, keramik gading, dan mawar putih'],
  ['taman', 'Taman bunga', 'Gapura mawar dan kelopak yang berjatuhan'],
  ['modern', 'Modern', 'Hitam putih dengan relief kala lili'],
];
const LAIN = ['klasik', 'rustic', 'pantai', 'megamendung', 'langit', 'deco', 'sakura'];

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Instrument+Serif&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
*{box-sizing:border-box;margin:0}
body{width:1080px;height:1350px;overflow:hidden;position:relative;color:#F7F1E3;font:500 34px/1.45 'Plus Jakarta Sans';
 background:linear-gradient(rgba(31,42,68,.9),rgba(31,42,68,.9)),url(${ASAL}/assets/hiasan/klasik-kain-nila.webp) center/300px,#1F2A44}
body.terang{color:#1F2A44;background:#F3EEE2}
h1{font:400 118px/1 'Instrument Serif';letter-spacing:-.01em;text-wrap:balance}
.hp{position:absolute;border-radius:48px;border:11px solid #0E1424;box-shadow:0 0 0 2px #B08D57,0 40px 80px rgba(0,0,0,.45);overflow:hidden;background:#0E1424}
.hp img{display:block;width:100%}
.merek{position:absolute;display:flex;align-items:center;gap:18px;font:400 46px/1 'Instrument Serif'}
.merek img{width:58px;height:58px;border-radius:13px}
.emas{color:#D9B678}.terang .emas{color:#8A6930}
`;
const merek = (gaya) => `<div class="merek" style="${gaya}"><img src="${ASAL}/favicon.svg">Lawangsari</div>`;

(async () => {
  const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const foto = {};
  const semua = [...TPL.map((t) => t[0]), ...LAIN];
  const ambil = async (t) => {
    const p = await b.newPage({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 2 });
    await p.goto(`${ASAL}/undangan/?u=demo&t=${t}&to=${encodeURIComponent(TAMU)}`, { waitUntil: 'networkidle' });
    await p.waitForTimeout(3500);
    foto[t] = 'data:image/jpeg;base64,' + (await p.screenshot({ type: 'jpeg', quality: 92 })).toString('base64');
    await p.close();
  };
  for (let i = 0; i < semua.length; i += 4) await Promise.all(semua.slice(i, i + 4).map(ambil));

  const hp = (t, lebar, gaya) => `<div class="hp" style="width:${lebar}px;${gaya}"><img src="${foto[t]}"></div>`;
  const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  const simpan = async (nama, isi, kelas = '') => {
    await p.setContent(`<style>${CSS}</style><body class="${kelas}">${isi}</body>`, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(KE, nama + '.jpg'), type: 'jpeg', quality: 92 });
  };

  // Posting 1: harga
  const paket = [
    ['Hemat', '49.000', 'Nama tamu, peta, hitung mundur, RSVP', 'Aktif 3 bulan, 1 kali revisi'],
    ['Lengkap', '89.000', 'Isi Hemat, 10 foto, musik, rekening dan QRIS', 'Aktif 6 bulan, 3 kali revisi'],
    ['Eksklusif', '149.000', 'Isi Lengkap, 20 foto, dibantu menyusun kata-kata', 'Aktif 12 bulan, revisi sepuasnya sebelum disebar'],
  ];
  await simpan('1-harga', `<style>
    .p{display:grid;grid-template-columns:1fr auto;gap:10px 30px;padding:30px 0;border-top:2px solid #CDBB94}
    .p b{font:400 62px/1 'Instrument Serif'}.p i{font:400 76px/1 'Instrument Serif';text-align:right}
    .p i small{font-size:40px}.p span{grid-column:1/-1;font-size:32px}.p .r{color:#5D6675}</style>
    <div style="padding:70px 84px 0"><h1 style="margin-bottom:40px">Undangan digital mulai Rp49.000</h1>
    ${paket.map(([n, h, a, r]) => `<div class="p"><b>${n}</b><i><small>Rp</small>${h}</i><span>${a}</span><span class="r">${r}</span></div>`).join('')}
    <p style="border-top:2px solid #CDBB94;padding-top:28px;font-size:32px">Bayar setelah contoh undangan Anda kami tunjukkan.</p></div>
    ${merek('left:84px;bottom:52px')}`, 'terang');

  // Posting 2: carousel desain
  await simpan('2-desain-01', `<h1 style="padding:70px 84px 0;width:1000px;font-size:112px">15 desain, dari adat sampai modern</h1>
    ${hp('bali', 400, 'left:-40px;top:520px;rotate:-9deg')}${hp('taman', 400, 'right:-40px;top:520px;rotate:9deg')}${hp('jawa', 440, 'left:320px;top:420px')}
    `);
  for (let i = 0; i < TPL.length; i++) {
    const [t, n, k] = TPL[i];
    await simpan(`2-desain-${String(i + 2).padStart(2, '0')}`, `${hp(t, 500, 'left:290px;top:60px')}
      <div style="position:absolute;left:84px;right:84px;bottom:54px;text-align:center"><h1 style="font-size:82px">${n}</h1><p style="margin-top:14px;font-size:31px">${k}</p></div>`, i % 2 ? 'terang' : '');
  }
  await simpan('2-desain-10', `<h1 style="padding:84px 84px 0;font-size:100px">Masih ada 7 desain lain</h1>
    ${LAIN.map((t, i) => hp(t, 226, i < 4 ? `left:${58 + i * 246}px;top:290px;border-width:7px;border-radius:30px` : `left:${181 + (i - 4) * 246}px;top:775px;border-width:7px;border-radius:30px`)).join('')}
    <p style="position:absolute;left:0;right:0;bottom:38px;text-align:center;font-size:31px">Coba semuanya lewat link di profil</p>`);

  // Posting 3: perkenalan
  await simpan('3-perkenalan', `${hp('keraton', 500, 'right:64px;top:215px')}
    <h1 style="position:absolute;left:84px;top:215px;width:400px;font-size:90px">Setiap tamu disapa dengan nama&shy;nya</h1>
    <p style="position:absolute;left:84px;top:740px;width:370px;font-size:33px">Undangan pernikahan digital. Dibuka dari HP, tanpa pasang aplikasi.</p>
    ${merek('left:84px;top:84px')}`);
  await b.close();
})();
