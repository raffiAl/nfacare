export type DonationStatus = "PENDING" | "VERIFIED" | "REJECTED";

export interface Donation {
  id: string;
  donor_name: string;
  amount: number;
  unique_code: number;
  total_transfer: number;
  message: string | null;
  proof_url: string | null;
  status: DonationStatus;
  created_at: string;
  verified_at: string | null;
}

/** Baris view publik (tanpa kode unik & tanpa donasi PENDING/REJECTED) */
export interface PublicDonation {
  id: string;
  donor_name: string;
  amount: number;
  message: string | null;
  donated_at: string;
}

export interface Expense {
  id: string;
  title: string;
  description: string | null;
  amount: number;
  receipt_image_url: string;
  spent_at: string;
  created_at: string;
}

export interface Post {
  id: string;
  title: string;
  slug: string;
  content: string;
  cover_image_url: string | null;
  published_at: string;
}

export interface PoolSummary {
  total_in: number;
  total_out: number;
  current_balance: number;
}

export interface DonationInput {
  donorName: string;
  amount: number;
  uniqueCode: number;
  message: string | null;
  proofUrl: string | null;
}

export interface TrackResult {
  status: DonationStatus;
  amount: number;
  created_at: string;
  verified_at: string | null;
}

export interface MonthlyPoint {
  key: string;
  label: string;
  masuk: number;
  keluar: number;
}

export interface TopDonor {
  name: string;
  total: number;
  count: number;
}
