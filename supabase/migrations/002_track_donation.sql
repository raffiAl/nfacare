-- ===========================================================================
-- Migrasi 002 — Fitur Lacak Donasi (NFACare v2)
-- Jalankan sekali di Supabase SQL Editor setelah skema dasar (PANDUAN.md §3-4).
--
-- Donatur mengecek status donasinya dengan memasukkan nominal pokok + kode
-- unik di halaman /lacak. Fungsi ini sengaja TIDAK mengembalikan nama donatur
-- agar tidak membocorkan data orang lain. Jendela pencarian: 7 hari terakhir.
-- ===========================================================================

create or replace function public.check_donation_status(
  p_amount bigint,
  p_unique_code int
)
returns table (
  status text,
  amount bigint,
  created_at timestamptz,
  verified_at timestamptz
)
language sql
security definer
set search_path = public
stable
as $$
  select d.status, d.amount, d.created_at, d.verified_at
  from public.donations d
  where d.amount = p_amount
    and d.unique_code = p_unique_code
    and d.created_at >= now() - interval '7 days'
  order by d.created_at desc
  limit 1;
$$;

-- Batasi akses hanya untuk peran aplikasi (bukan semua role database)
revoke all on function public.check_donation_status(bigint, int) from public;
grant execute on function public.check_donation_status(bigint, int)
  to anon, authenticated;
