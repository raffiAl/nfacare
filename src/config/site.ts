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
    bankName: "Bank BSI",
    accountNumber: "7317776588",
    accountHolder: "Kas NFACare",
  },

  // QRIS asli merchant "NFA CARE" (Kab. Sukabumi) — vektor SVG hasil regenerasi
  // dari foto QRIS, payload terverifikasi identik. Catatan: QRIS ini terhubung
  // ke akun DANA merchant, sehingga donasi via QRIS masuk ke DANA, bukan
  // mutasi rekening BSI di atas.
  qrisImage: "/demo/qris.svg",
  qrisNote: "Pindai QRIS di atas, lalu transfer tepat sesuai total (termasuk kode unik).",

  // Kontak admin (untuk konfirmasi manual via WhatsApp)
  whatsapp: "6281462315811",
  telegram: null, // TODO (opsional): isi username channel/komite, mis. "nfacare_id"

  // Batas donasi
  minDonation: 10_000,
} as const;

export type SiteConfig = typeof siteConfig;
