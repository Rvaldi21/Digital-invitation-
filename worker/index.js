// =====================================================================
// worker/index.js — PROGRAM KECIL DI CLOUDFLARE
//
// 1. PRATINJAU LINK: saat link undangan dikirim di WhatsApp dkk., aplikasi
//    itu mengintip halaman untuk mengambil judul & gambar. Khusus untuk
//    "pengintip" itu, nama mempelai, tanggal, dan foto sampul diisikan ke
//    <head>. Tamu biasa langsung mendapat halaman apa adanya (tetap cepat).
// 2. PENJAGA DATABASE: tiap hari (jadwal di wrangler.jsonc → triggers)
//    memanggil Supabase sekali supaya project gratis tidak dijeda.
// 3. CADANGAN DATA harian: lihat cadangan.js.
//
// Alamat & kunci Supabase diambil dari web/assets/js/config.js.
// Hanya memakai kunci publishable; JANGAN menaruh kunci rahasia di sini.
// =====================================================================

import './pengaturan.js';
import '../web/assets/js/config.js';
import { apiCadangan, cadanganHarian } from './cadangan.js';

const cfg = globalThis.APP_CONFIG;
const SUPABASE = cfg.SUPABASE_URL.replace(/\/+$/, '');

// Nama "pengintip" link dari aplikasi pesan & media sosial
const PENGINTIP = /whatsapp|facebookexternalhit|facebot|telegrambot|twitterbot|slackbot|discordbot|linkedinbot|line-poker|skypeuripreview|pinterest|viber|kakaotalk|applebot|googlebot|bingbot/i;

const BATAS_TUNGGU = 4000;   // milidetik; lewat dari ini dipakai pratinjau umum

async function ambilUndangan(slug) {
  const res = await fetch(`${SUPABASE}/rest/v1/rpc/get_invitation`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: cfg.SUPABASE_KEY },
    body: JSON.stringify({ p_slug: slug }),
    signal: AbortSignal.timeout(BATAS_TUNGGU),
  });
  if (!res.ok) throw new Error(`Supabase menjawab ${res.status}`);
  return res.json();
}

const panggilan = (nama, lengkap) => (nama || '').trim() || (lengkap || '').trim().split(' ')[0];

// Foto sampul versi JPG (dibuat panel admin saat upload, lihat admin/gambar.js).
// Foto lama yang belum punya versi JPG: pakai foto aslinya.
async function gambarUndangan(inv) {
  const path = inv.cover_photo_path;
  if (!path) return null;   // dipakai gambar umum
  const url = (p) => `${SUPABASE}/storage/v1/object/public/${cfg.STORAGE_BUCKET}/${p.split('/').map(encodeURIComponent).join('/')}`;
  const jpg = url(path.replace(/\.\w+$/, cfg.PRATINJAU_LINK.AKHIRAN));
  const ada = await fetch(jpg, { method: 'HEAD', signal: AbortSignal.timeout(BATAS_TUNGGU) }).then((r) => r.ok, () => false);
  return ada ? { url: jpg, lebar: 1200, tinggi: 630 } : { url: url(path) };
}

async function isiPratinjau(url) {
  const slug = (url.searchParams.get('u') || 'demo').trim().toLowerCase();
  const tamu = (url.searchParams.get('to') || '').trim().slice(0, 100);
  const untuk = tamu ? `Kepada Yth. ${tamu}. ` : '';

  if (slug === 'demo') {
    const minta = url.searchParams.get('t');
    const t = Object.hasOwn(cfg.TEMPLATES, minta || '') ? minta : 'klasik';
    return {
      judul: 'Raka & Nadia | Contoh undangan Lawangsari',
      isi: `${untuk}Contoh undangan digital, template ${cfg.TEMPLATES[t].label}.`,
      gambar: { url: `${url.origin}/assets/contoh-template/${t}.jpg`, lebar: 390, tinggi: 844 },
    };
  }

  const inv = await ambilUndangan(slug);   // draft & link salah → null → pratinjau umum
  if (!inv) return null;
  const mulai = (inv.events || []).map((e) => e.starts_at).filter(Boolean).sort()[0];
  const tanggal = mulai && new Date(mulai).toLocaleDateString(cfg.LOCALE,
    { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: cfg.TIMEZONE });
  return {
    judul: `${panggilan(inv.groom_nickname, inv.groom_name)} & ${panggilan(inv.bride_nickname, inv.bride_name)} | Undangan Pernikahan`,
    isi: untuk + (tanggal ? `${tanggal}. ` : '') + cfg.PRATINJAU_LINK.AJAKAN,
    gambar: await gambarUndangan(inv),
  };
}

// Draft, link salah, atau database mati: judul & isi dari index.html, gambar umum.
// Alamatnya mengikuti alamat yang dibuka, jadi tetap benar kalau alamat website diganti.
const pratinjauUmum = (url) => ({ gambar: { url: `${url.origin}/promosi/pratinjau-undangan.jpg`, lebar: 1200, tinggi: 630 } });

// Mengisi tag <meta> yang sudah ada di undangan/index.html.
// setAttribute otomatis mengamankan tanda kutip, jadi nama tamu tidak bisa menyisipkan kode.
function tulis(halaman, { judul, isi, gambar }) {
  const isian = { 'og:image': gambar.url, 'og:image:width': gambar.lebar, 'og:image:height': gambar.tinggi };
  if (judul) Object.assign(isian, { 'og:title': judul, 'og:description': isi });
  return new HTMLRewriter()
    .on('title', { element(e) { if (judul) e.setInnerContent(judul); } })
    .on('meta[property^="og:"]', {
      element(e) {
        const nama = e.getAttribute('property');
        if (!(nama in isian)) return;
        if (isian[nama]) e.setAttribute('content', String(isian[nama]));
        else e.remove();
      },
    })
    .transform(halaman);
}

export default {
  async fetch(request, env) {
    if (/^\/api\/cadangan(\/|$)/.test(new URL(request.url).pathname)) return apiCadangan(request, env, cfg);

    const halaman = await env.ASSETS.fetch(request);
    const html = (halaman.headers.get('content-type') || '').includes('text/html');
    if (!html || halaman.status !== 200 || !PENGINTIP.test(request.headers.get('user-agent') || '')) return halaman;
    const url = new URL(request.url);
    const umum = pratinjauUmum(url);
    try {
      const data = await isiPratinjau(url);
      return tulis(halaman, { ...umum, ...data, gambar: data?.gambar || umum.gambar });
    } catch (err) {
      console.error('Pratinjau link gagal, dipakai pratinjau umum:', err.message);
      return tulis(halaman, umum);
    }
  },

  async scheduled(event, env) {
    await jagaDatabase();
    await cadanganHarian(env, cfg);
  },
};

async function jagaDatabase() {
  for (let coba = 1; coba <= 3; coba++) {
    try {
      await ambilUndangan('penjaga-database');   // slug ini memang tidak ada; yang penting database bekerja
      console.log('Database dijaga tetap aktif.');
      return;
    } catch (err) {
      console.error(`Penjaga database gagal (percobaan ${coba}):`, err.message);
    }
  }
  throw new Error('Database tidak menjawab. Cek dashboard Supabase, mungkin project dijeda.');
}
