// =====================================================================
// worker/cadangan.js — CADANGAN DATA OTOMATIS
//
// Tiap hari semua undangan, acara, daftar foto, rekening, dan RSVP disalin
// dari Supabase ke penyimpanan Cloudflare (KV). FILE foto tidak ikut.
//
// Kunci pengambil cadangan dibuat di sini saat admin menekan "Aktifkan" dan
// hanya tersimpan di KV; Supabase hanya menyimpan sidik jarinya (09_cadangan.sql).
// Semua alamat /api/cadangan mewajibkan login admin.
// =====================================================================

const SIMPAN_HARIAN = 35;     // hari
const SIMPAN_BULANAN = 400;   // hari; cadangan tanggal 1 disimpan lebih lama
const AWALAN = 'cadangan/';

class Galat extends Error {
  constructor(pesan, status) { super(pesan); this.status = status; }
}

async function rpc(cfg, nama, isi, token) {
  const headers = { 'Content-Type': 'application/json', apikey: cfg.SUPABASE_KEY };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${cfg.SUPABASE_URL.replace(/\/+$/, '')}/rest/v1/rpc/${nama}`, {
    method: 'POST', headers, body: JSON.stringify(isi), signal: AbortSignal.timeout(25000),
  });
  const teks = await res.text();
  if (!res.ok) {
    if (teks.includes('PGRST202')) throw new Galat('Jalankan dulu supabase/09_cadangan.sql di Supabase (SQL Editor → Run), lalu coba lagi.', 409);
    throw new Galat(`Supabase menjawab ${res.status}`, res.status === 401 ? 401 : 502);
  }
  return teks;
}

async function simpanCadangan(env, cfg, kunci) {
  const waktu = new Date().toISOString();
  try {
    const teks = await rpc(cfg, 'ambil_cadangan', { p_kunci: kunci });
    const jumlah = teks.slice(0, 400).match(/"undangan"\s*:\s*(\d+),\s*"rsvp"\s*:\s*(\d+)/);
    if (!jumlah || !teks.trimEnd().endsWith('}')) throw new Galat('Isi cadangan tidak lengkap', 502);
    const info = { undangan: Number(jumlah[1]), rsvp: Number(jumlah[2]), ukuran: teks.length };
    const hari = waktu.slice(8, 10) === '01' ? SIMPAN_BULANAN : SIMPAN_HARIAN;
    await env.CADANGAN.put(AWALAN + waktu, teks, { metadata: info, expirationTtl: hari * 86400 });
    await env.CADANGAN.put('status', JSON.stringify({ waktu, berhasil: true }));
    return { waktu, ...info };
  } catch (err) {
    await env.CADANGAN.put('status', JSON.stringify({ waktu, berhasil: false, pesan: err.message }));
    throw err;
  }
}

// Dipanggil jadwal harian
export async function cadanganHarian(env, cfg) {
  const kunci = await env.CADANGAN.get('kunci');
  if (!kunci) { console.log('Cadangan belum diaktifkan di panel admin.'); return; }
  const c = await simpanCadangan(env, cfg, kunci);
  console.log(`Cadangan tersimpan: ${c.undangan} undangan, ${c.rsvp} RSVP.`);
}

async function daftar(env) {
  const semua = [];
  let cursor;
  do {
    const hal = await env.CADANGAN.list({ prefix: AWALAN, cursor });
    semua.push(...hal.keys.map((k) => ({ waktu: k.name.slice(AWALAN.length), ...k.metadata })));
    cursor = hal.list_complete ? null : hal.cursor;
  } while (cursor);
  return semua.reverse();   // terbaru dulu
}

async function aktifkan(env, cfg, token) {
  const kunci = [...crypto.getRandomValues(new Uint8Array(32))].map((b) => b.toString(16).padStart(2, '0')).join('');
  const sidik = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(kunci)));
  await rpc(cfg, 'atur_kunci_cadangan', { p_hash: [...sidik].map((b) => b.toString(16).padStart(2, '0')).join('') }, token);
  await env.CADANGAN.put('kunci', kunci);
  return simpanCadangan(env, cfg, kunci);
}

const jawab = (isi, status = 200) => new Response(typeof isi === 'string' ? isi : JSON.stringify(isi), {
  status,
  headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
});

export async function apiCadangan(request, env, cfg) {
  try {
    const token = (request.headers.get('authorization') || '').match(/^Bearer (.+)$/)?.[1];
    if (!token) throw new Galat('Harus login sebagai admin.', 401);
    if ((await rpc(cfg, 'is_admin', {}, token)).trim() !== 'true') throw new Galat('Hanya untuk admin.', 403);

    const bagian = decodeURIComponent(new URL(request.url).pathname).replace(/^\/api\/cadangan\/?/, '');
    if (request.method === 'GET' && !bagian) {
      const [kunci, status, list] = await Promise.all([env.CADANGAN.get('kunci'), env.CADANGAN.get('status', 'json'), daftar(env)]);
      return jawab({ aktif: !!kunci, status, daftar: list });
    }
    if (request.method === 'GET' && /^[\d\-T:.]+Z$/.test(bagian)) {
      const teks = await env.CADANGAN.get(AWALAN + bagian);
      if (!teks) throw new Galat('Cadangan itu tidak ditemukan.', 404);
      return jawab(teks);
    }
    if (request.method === 'POST' && bagian === 'aktifkan') return jawab(await aktifkan(env, cfg, token));
    if (request.method === 'POST' && !bagian) {
      const kunci = await env.CADANGAN.get('kunci');
      if (!kunci) throw new Galat('Cadangan belum diaktifkan.', 409);
      return jawab(await simpanCadangan(env, cfg, kunci));
    }
    throw new Galat('Tidak ditemukan.', 404);
  } catch (err) {
    if (!err.status) console.error('API cadangan:', err);
    return jawab({ pesan: err.status ? err.message : 'Cadangan gagal. Coba lagi.' }, err.status || 500);
  }
}
