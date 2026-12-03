# NFACare — Kas Donasi Terbuka (v2)

Sistem kas donasi terbuka model **Single-Pool** dengan verifikasi manual berbasis **kode unik**, dibangun ulang di atas **Next.js 16 + Tailwind CSS 4 + shadcn/ui + Supabase**.

> Saldo publik dihitung realtime dari: `Σ Donasi VERIFIED − Σ Pengeluaran`.

## Fitur v2

**Halaman publik (`/`)**
- Hero dengan saldo teranimasi, rasio penyaluran, dan donatur terverifikasi
- Grafik arus kas 12 bulan terakhir (donasi masuk vs penyaluran)
- Daftar donasi terverifikasi dengan pencarian, "muat lebih banyak", dan papan **donatur teratas**
- Riwayat pengeluaran dengan tautan bukti nota
- Berita & laporan kegiatan
- Mode gelap/terang (tersimpan di preferensi browser)

**Alur donasi (`/donasi`)**
- Nominal cepat (chip) + input berformat ribuan
- Kode unik 3 digit otomatis (RPC `generate_unique_code`) — anti bentrok 24 jam
- Halaman instruksi transfer: total besar + tombol salin, kartu rekening, QRIS, langkah 1-2-3
- Tombol kabari admin via WhatsApp & ajak ikut donasi

**Lacak donasi (`/lacak`)**
- Donatur cek status (PENDING/VERIFIED/REJECTED) via nominal + kode unik
- RPC khusus `check_donation_status` yang tidak membocorkan nama donatur

**Dashboard admin (`/admin`)**
- Login Supabase Auth (dicocokkan fungsi `is_admin()`)
- Kartu statistik: antrian verifikasi, verifikasi hari ini, saldo, jumlah donatur
- Tabel donasi: pencarian, filter status, pagination, **export CSV** (kompatibel Excel Indonesia)
- Verifikasi approve/tolak + pencatatan pengeluaran (wajib nota) + penerbitan berita
- Notifikasi Telegram dengan tombol Approve/Tolak tetap berfungsi (tidak berubah dari v1)

**Mode demo**
- `NEXT_PUBLIC_DEMO_MODE=true` atau query `?demo=1` → seluruh UI terisi data contoh tanpa menyentuh database. Cocok untuk demo ke donatur/uji tampilan.

## Yang tidak berubah dari v1

- Struktur database (`donations`, `expenses`, `posts`, view `public_donations` & `pool_summary`, RLS, RPC `generate_unique_code`, trigger `verified_at`)
- Edge Function `notify-donation` & `telegram-webhook` beserta webhook Telegram-nya
- Bucket Storage `donation-assets` (`proofs/`, `receipts/`, `posts/`)

## Setup

```bash
npm install          # atau bun install / pnpm install
cp .env.example .env.local   # isi kredensial Supabase
npm run dev
```

Buka <http://localhost:3000>.

### Environment variables

| Variabel | Wajib | Keterangan |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | ya | URL project Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ya | Anon/publishable key (aman dipublikasikan, dilindungi RLS) |
| `NEXT_PUBLIC_DEMO_MODE` | tidak | `true` = jalankan dengan data demo |

### Migrasi dari v1 (React + Vite)

1. **Environment Vercel** — tambah `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` (nilai sama dengan `VITE_*` lama), lalu redeploy. Preset "Vite" yang tersimpan di project Vercel otomatis ditimpa oleh `vercel.json` baru (`framework: nextjs`).
2. **Migrasi SQL (sekali)** — jalankan `supabase/migrations/002_track_donation.sql` di Supabase SQL Editor untuk mengaktifkan halaman Lacak Donasi.
3. **Konfigurasi identitas** — edit satu file saja: `src/config/site.ts` (rekening, QRIS, WhatsApp admin, nominal minimal).
4. Skema database, RLS, Storage, dan Edge Function **tidak perlu diubah**.

### Mengganti QRIS & rekening

1. Letakkan gambar QRIS asli di `public/` (mis. `public/qris.png`).
2. Buka `src/config/site.ts`, set `qrisImage: "/qris.png"` dan isi `bank` + `whatsapp`.
3. QRIS contoh bawaan (`public/demo/qris-demo.svg`) sengaja **tidak dapat dipindai**.

## Struktur

```
src/
  app/                 # route: /, /donasi, /lacak, /admin
  components/
    site/              # header, footer, shell (konteks global), angka animasi
    home/              # hero, grafik arus kas, daftar donasi/pengeluaran/berita
    donate/            # alur donasi 2 langkah (form → instruksi transfer)
    track/             # form & dialog lacak donasi
    admin/             # login, statistik, tabel donasi, pengeluaran, berita
  lib/                 # lapisan data (Supabase vs demo), format, statistik
  config/site.ts       # SATU file untuk semua identitas (rekening, QRIS, WA)
supabase/
  functions/           # edge function Telegram (tetap dari v1)
  migrations/          # 002_track_donation.sql
```

## Deploy

Timbol ke GitHub → import di Vercel (auto-detect Next.js) → set env vars → deploy.
Pastikan akun admin ada di Supabase Authentication dan emailnya cocok dengan fungsi `is_admin()` di database.

---

Dibangun untuk transparansi penuh: setiap rupiah dapat diverifikasi publik.