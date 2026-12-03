import type {
  Donation,
  Expense,
  Post,
  PublicDonation,
} from "./types";

/** PRNG deterministik agar data demo konsisten antar-reload. */
function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20261203);

function isoDaysAgo(days: number, hour = 10, minute = 24): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

const DONOR_NAMES = [
  "Ahmad Fauzi", "Siti Rahmawati", "Hamba Allah", "Budi Santoso",
  "Dewi Lestari", "Keluarga Wijaya", "Rizky Pratama", "Nadia Amelia",
  "Hamba Allah", "Hendra Gunawan", "Fitri Handayani", "Dimas Anggara",
  "Hamba Allah", "Alumni SMA 5", "Rina Marlina", "Yusuf Maulana",
  "Hamba Allah", "Ayu Kusuma", "Bagas Nugroho", "Sari Wulandari",
  "Hamba Allah", "Komunitas Sepeda Pagi", "Fajar Ramadhan", "Lia Andriani",
  "Hamba Allah", "Tono Sutrisno", "Mega Puspita", "Arif Hidayat",
  "Hamba Allah", "Kantor Pos Kota",
];

const MESSAGES = [
  "Semoga bermanfaat untuk anak-anak yatim.", null, null,
  "Barakallahu fiikum, semoga lancar.", "Sedikit dari rezeki kami.",
  "Semoga kegiatan NFACare makin luas.", null,
  "Untuk paket sembako bulan depan ya.", "Tetap semangat berjuang!",
  "Amal untuk almarhum bapak.", null, "Semoga cepat tercapai targetnya.",
  "Dari kami sekeluarga.", null, "Ikut mengupayakan kebaikan.",
];

const AMOUNTS = [
  50_000, 88_000, 100_000, 120_000, 150_000, 200_000, 250_000, 300_000,
  400_000, 500_000, 750_000, 1_000_000, 1_500_000, 2_000_000, 2_500_000,
];

function codeFor(i: number): number {
  return 101 + ((i * 173) % 890); // 101..990, unik per indeks
}

/** Donasi demo: 30 VERIFIED tersebar ~7 bulan, 4 PENDING, 2 REJECTED. */
function buildDonations(): Donation[] {
  const list: Donation[] = [];
  const total = 30;
  for (let i = 0; i < total; i++) {
    // tersebar dari 215 hari lalu sampai 2 hari lalu
    const daysAgo = Math.round(215 - (i * 213) / (total - 1));
    const amount = AMOUNTS[Math.floor(rand() * AMOUNTS.length)];
    const name = DONOR_NAMES[i % DONOR_NAMES.length];
    const message = MESSAGES[(i * 3) % MESSAGES.length];
    const code = codeFor(i);
    const verifiedDate = isoDaysAgo(daysAgo, 9 + (i % 10), (i * 7) % 60);
    list.push({
      id: `demo-don-${String(i + 1).padStart(3, "0")}`,
      donor_name: name,
      amount,
      unique_code: code,
      total_transfer: amount + code,
      message,
      proof_url: i % 5 === 0 ? "/demo/nota-demo.svg" : null,
      status: "VERIFIED",
      created_at: isoDaysAgo(daysAgo + 1, 8 + (i % 12), (i * 11) % 60),
      verified_at: verifiedDate,
    });
  }

  // 4 PENDING (1-2 hari terakhir) untuk antrian verifikasi admin
  const pendingSpecs: Array<[string, number, string | null]> = [
    ["Ibu Ratna", 300_000, "Untuk santunan bulan ini."],
    ["Hamba Allah", 150_000, null],
    ["Galang Dana RT 04", 1_250_000, "Hasil iuran warga, mohon dicek."],
    ["Hamba Allah", 75_000, null],
  ];
  pendingSpecs.forEach(([name, amount, message], i) => {
    const code = 401 + i * 137;
    list.push({
      id: `demo-don-p${i + 1}`,
      donor_name: name,
      amount,
      unique_code: code,
      total_transfer: amount + code,
      message,
      proof_url: i === 0 ? "/demo/nota-demo.svg" : null,
      status: "PENDING",
      created_at: isoDaysAgo(i % 2, 14 + i, 12 + i * 9),
      verified_at: null,
    });
  });

  // 2 REJECTED (nominal tidak cocok)
  const rejectedSpecs: Array<[string, number]> = [
    ["Joko Susilo", 200_000],
    ["Hamba Allah", 100_000],
  ];
  rejectedSpecs.forEach(([name, amount], i) => {
    const code = 611 + i * 173;
    list.push({
      id: `demo-don-r${i + 1}`,
      donor_name: name,
      amount,
      unique_code: code,
      total_transfer: amount + code,
      message: null,
      proof_url: null,
      status: "REJECTED",
      created_at: isoDaysAgo(9 + i * 4, 10 + i, 30),
      verified_at: null,
    });
  });

  return list;
}

/** Pengeluaran demo dengan bukti nota. */
function buildExpenses(): Expense[] {
  const rows: Array<[string, string, number, number]> = [
    ["Paket Sembako Tahap 1", "50 paket untuk 50 keluarga prasejahtera.", 2_100_000, 196],
    ["Santunan Anak Yatim", "30 anak binaan, @Rp60.000.", 1_800_000, 168],
    ["Biaya Operasional Q3", "Transport & ATK kegiatan penyaluran.", 350_000, 140],
    ["Modal Usaha Binaan", "2 keluarga binaan usaha kuliner.", 2_500_000, 112],
    ["Bantuan Medis Darurat", "Operasi Ibu Sri, warga binaan.", 3_000_000, 84],
    ["Paket Sekolah", "Tas, buku & alat tulis 40 siswa.", 1_650_000, 56],
    ["Sembako Tahap 2", "45 paket jelang akhir tahun.", 2_025_000, 28],
    ["Konsumsi Panitia Kegiatan", "Rapat koordinasi penyaluran.", 275_000, 14],
    ["Santunan Disabilitas", "10 penerima, @Rp100.000.", 1_000_000, 6],
  ];
  return rows.map(([title, description, amount, daysAgo], i) => ({
    id: `demo-exp-${String(i + 1).padStart(3, "0")}`,
    title,
    description,
    amount,
    receipt_image_url: "/demo/nota-demo.svg",
    spent_at: isoDaysAgo(daysAgo, 12, 0).slice(0, 10),
    created_at: isoDaysAgo(daysAgo - 1, 15, 20),
  }));
}

/** Berita / laporan kegiatan demo. */
function buildPosts(): Post[] {
  return [
    {
      id: "demo-post-001",
      title: "Penyaluran Tahap 2: 45 Paket Sembako Jelang Akhir Tahun",
      slug: "penyaluran-tahap-2-45-paket-sembako",
      content:
        "Alhamdulillah, penyaluran tahap kedua telah selesai dilaksanakan pada pekan lalu.\n\nSebanyak 45 paket sembako diserahkan langsung ke keluarga prasejahtera di tiga wilayah binaan. Seluruh pengeluaran tercatat pada kolom Riwayat Pengeluaran lengkap dengan foto nota.\n\nTerima kasih kepada seluruh donatur yang telah mempercayakan dana melalui NFACare. Laporan keuangan selalu dapat dipantau publik di halaman ini.",
      cover_image_url: "/demo/cover-sembako.svg",
      published_at: isoDaysAgo(26, 9, 0),
    },
    {
      id: "demo-post-002",
      title: "Santunan Disabilitas untuk 10 Penerima Manfaat",
      slug: "santunan-disabilitas-10-penerima",
      content:
        "Kegiatan santunan disabilitas berjalan khidmat dan tertib. Sepuluh penerima manfaat masing-masing menerima bantuan Rp100.000 disertai sembako ringan.\n\nDana bersumber dari kas terbuka NFACare periode November. Bukti pengeluaran dapat dilihat pada bagian Riwayat Pengeluaran & Nota.",
      cover_image_url: "/demo/cover-santunan.svg",
      published_at: isoDaysAgo(5, 16, 30),
    },
    {
      id: "demo-post-003",
      title: "Laporan Transparansi Kuartal III 2026",
      slug: "laporan-transparansi-q3-2026",
      content:
        "Ringkasan kuartal III 2026:\n\n- Total donasi terverifikasi: naik 38% dibanding kuartal sebelumnya.\n- Dana tersalurkan ke 4 program utama: sembako, pendidikan, medis darurat, dan modal usaha.\n- Saldo kas dipertahankan untuk kebutuhan darurat.\n\nRincian lengkap setiap transaksi tersedia di kolom Donasi Terverifikasi dan Riwayat Pengeluaran di halaman utama. Audit mandiri dipersilakan — semua bukti nota publik.",
      cover_image_url: "/demo/cover-laporan.svg",
      published_at: isoDaysAgo(60, 8, 45),
    },
  ];
}

// ---------------------------------------------------------------------------
// State demo (mutable) — dibuat sekali per sesi browser
// ---------------------------------------------------------------------------
let demoDonations: Donation[] | null = null;
let demoExpenses: Expense[] | null = null;
let demoPosts: Post[] | null = null;

export function getDemoDonations(): Donation[] {
  if (!demoDonations) demoDonations = buildDonations();
  return demoDonations;
}
export function getDemoExpenses(): Expense[] {
  if (!demoExpenses) demoExpenses = buildExpenses();
  return demoExpenses;
}
export function getDemoPosts(): Post[] {
  if (!demoPosts) demoPosts = buildPosts();
  return demoPosts;
}

export function getDemoPublicDonations(): PublicDonation[] {
  return getDemoDonations()
    .filter((d) => d.status === "VERIFIED")
    .map((d) => ({
      id: d.id,
      donor_name: d.donor_name,
      amount: d.amount,
      message: d.message,
      donated_at: d.verified_at ?? d.created_at,
    }))
    .sort(
      (a, b) =>
        new Date(b.donated_at).getTime() - new Date(a.donated_at).getTime(),
    );
}
