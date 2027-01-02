-- =====================================================================
-- 09_cadangan.sql — TAMBAHAN: CADANGAN DATA OTOMATIS
--
-- Jalankan SEKALI di database yang sudah berjalan (setelah 01–08):
-- Supabase → SQL Editor → New query → tempel → Run.
-- Aman dijalankan ulang. Hasil yang benar: "Success. No rows returned".
-- Setelah itu: panel admin → Cadangan → Aktifkan.
--
-- Analogi: petugas malam (worker/index.js di Cloudflare) datang tiap hari
-- membawa kunci, memfotokopi isi lemari, lalu menyimpannya di gedung lain.
-- Database hanya menyimpan SIDIK JARI kunci (hash), bukan kuncinya.
--
-- Isinya:
--   1. Tabel pengaturan_cadangan  → sidik jari kunci (tidak bisa dibaca siapa pun
--      lewat website)
--   2. atur_kunci_cadangan(hash)  → hanya admin
--   3. ambil_cadangan(kunci)      → hanya yang memegang kunci
--   4. pulihkan_cadangan(data,id) → hanya admin; MENAMBAH yang hilang,
--      tidak pernah menimpa atau menghapus data yang masih ada
-- =====================================================================

create table if not exists public.pengaturan_cadangan (
  id          boolean primary key default true check (id),   -- selalu hanya satu baris
  kunci_hash  text not null check (kunci_hash ~ '^[0-9a-f]{64}$'),
  diubah      timestamptz not null default now()
);
-- RLS aktif tanpa policy + hak dicabut = tidak ada yang bisa membuka tabel ini
alter table public.pengaturan_cadangan enable row level security;
revoke all on public.pengaturan_cadangan from anon, authenticated;


create or replace function public.atur_kunci_cadangan(p_hash text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Hanya admin yang boleh mengatur cadangan' using errcode = '42501';
  end if;
  insert into public.pengaturan_cadangan (id, kunci_hash) values (true, p_hash)
  on conflict (id) do update set kunci_hash = excluded.kunci_hash, diubah = now();
end;
$$;


-- Memakai tipe json (bukan jsonb) supaya urutannya tetap: ringkasan "jumlah"
-- ada di paling depan dan bisa dibaca Worker tanpa membongkar seluruh isi.
create or replace function public.ambil_cadangan(p_kunci text)
returns json
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if p_kunci is null or not exists (
    select 1 from public.pengaturan_cadangan
    where kunci_hash = encode(sha256(convert_to(p_kunci, 'UTF8')), 'hex')
  ) then
    raise exception 'Kunci cadangan salah' using errcode = '42501';
  end if;

  return json_build_object(
    'versi', 1,
    'dibuat', now(),
    'jumlah', json_build_object(
      'undangan', (select count(*) from public.invitations),
      'rsvp',     (select count(*) from public.rsvps)),
    'data', json_build_object(
      'invitations',       (select coalesce(json_agg(t order by t.created_at), '[]') from public.invitations t),
      'invitation_events', (select coalesce(json_agg(t), '[]') from public.invitation_events t),
      'invitation_photos', (select coalesce(json_agg(t), '[]') from public.invitation_photos t),
      'gift_accounts',     (select coalesce(json_agg(t), '[]') from public.gift_accounts t),
      'rsvps',             (select coalesce(json_agg(t), '[]') from public.rsvps t)));
end;
$$;


-- p_data = isi bagian "data" dari cadangan; p_id = satu undangan saja (kosong = semua).
-- Hasil: jumlah baris yang ditambahkan per tabel.
create or replace function public.pulihkan_cadangan(p_data jsonb, p_id uuid default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_tabel  text;
  v_kunci  text;
  v_kolom  text;
  v_baris  jsonb;
  v_ubah   int;
  v_jumlah int;
  v_hasil  jsonb := '{}';
begin
  if not public.is_admin() then
    raise exception 'Hanya admin yang boleh memulihkan cadangan' using errcode = '42501';
  end if;

  foreach v_tabel in array array['invitations', 'invitation_events', 'invitation_photos', 'gift_accounts', 'rsvps'] loop
    v_kunci := case when v_tabel = 'invitations' then 'id' else 'invitation_id' end;
    v_jumlah := 0;
    for v_baris in select value from jsonb_array_elements(coalesce(p_data -> v_tabel, '[]')) loop
      continue when p_id is not null and (v_baris ->> v_kunci) is distinct from p_id::text;

      -- Akun pemilik sudah tidak ada (mis. project baru) → undangan dikelola admin
      if v_tabel = 'invitations' and not exists (
        select 1 from public.profiles where id = (v_baris ->> 'owner_id')::uuid
      ) then
        v_baris := v_baris || '{"owner_id": null}';
      end if;

      -- Hanya kolom yang ada di cadangan; kolom yang lebih baru memakai nilai bawaannya
      select string_agg(quote_ident(column_name), ', ') into v_kolom
      from information_schema.columns
      where table_schema = 'public' and table_name = v_tabel and v_baris ? column_name;

      begin
        execute format(
          'insert into public.%1$I (%2$s) select %2$s from jsonb_populate_record(null::public.%1$I, $1) on conflict (id) do nothing',
          v_tabel, v_kolom) using v_baris;
        get diagnostics v_ubah = row_count;
        v_jumlah := v_jumlah + v_ubah;
      exception when unique_violation then
        raise exception 'Link "%" sudah dipakai undangan lain. Ganti dulu link undangan itu.', v_baris ->> 'slug'
          using errcode = 'P0001';
      end;
    end loop;
    v_hasil := v_hasil || jsonb_build_object(v_tabel, v_jumlah);
  end loop;
  return v_hasil;
end;
$$;


revoke execute on function public.atur_kunci_cadangan(text)       from public, anon;
revoke execute on function public.ambil_cadangan(text)            from public;
revoke execute on function public.pulihkan_cadangan(jsonb, uuid)  from public, anon;
grant  execute on function public.atur_kunci_cadangan(text)       to authenticated;
grant  execute on function public.ambil_cadangan(text)            to anon, authenticated;
grant  execute on function public.pulihkan_cadangan(jsonb, uuid)  to authenticated;

-- Beri tahu API Supabase bahwa ada fungsi baru
notify pgrst, 'reload schema';
