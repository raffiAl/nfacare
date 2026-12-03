/**
 * Konfigurasi utama NFACare.
 * GANTI nilai rekening & WhatsApp di sini — semua halaman otomatis ikut berubah.
 */
export const siteConfig = {
  name: "NFACare",
  tagline: "Kas Donasi Terbuka",
  description:
    "Satu kantong dana bersama. Semua pemasukan terverifikasi dan penyaluran disertai bukti nota — dapat dipantau publik kapan saja.",

  // Informasi rekening tujuan donasi
  bank: {
    bankName: "Bank BRI",
    accountNumber: "0000-01-000000-50-0", // TODO: ganti dengan nomor rekening asli
    accountHolder: "Kas NFACare",
  },

  // QRIS: letakkan file QRIS (PNG/SVG) di /public/qris.png lalu isi "qris.png"
  // atau isi URL gambar QRIS dari Supabase Storage.
  qrisImage: "/demo/qris-demo.svg",
  qrisNote: "Pindai QRIS di atas, lalu transfer tepat sesuai total (termasuk kode unik).",

  // Kontak admin (untuk konfirmasi manual via WhatsApp)
  whatsapp: "6281234567890", // TODO: ganti dengan nomor WhatsApp admin (format 62xxx)
  telegram: null, // TODO (opsional): isi username channel/komite, mis. "nfacare_id"

  // Batas donasi
  minDonation: 10_000,
} as const;

export type SiteConfig = typeof siteConfig;
