"use client";

import { getSupabase, hasSupabaseEnv } from "./supabase";
import {
  getDemoDonations,
  getDemoExpenses,
  getDemoPosts,
  getDemoPublicDonations,
} from "./demo-data";
import { sumAmounts } from "./stats";
import type {
  Donation,
  DonationInput,
  DonationStatus,
  Expense,
  Post,
  PoolSummary,
  PublicDonation,
  TrackResult,
} from "./types";

// ---------------------------------------------------------------------------
// Mode demo: aktif via NEXT_PUBLIC_DEMO_MODE=true atau query ?demo=1
// ---------------------------------------------------------------------------
function initialDemoFlag(): boolean {
  if (process.env.NEXT_PUBLIC_DEMO_MODE === "true") return true;
  if (typeof window !== "undefined") {
    return new URLSearchParams(window.location.search).get("demo") === "1";
  }
  return false;
}

let demoFlag = initialDemoFlag();

export function isDemoMode(): boolean {
  return demoFlag;
}
export function setDemoMode(v: boolean): void {
  demoFlag = v;
}

function requireLive(): void {
  if (!hasSupabaseEnv()) {
    throw new Error(
      "Mode live membutuhkan env NEXT_PUBLIC_SUPABASE_URL & NEXT_PUBLIC_SUPABASE_ANON_KEY. Setel di .env.local atau di Vercel.",
    );
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// ---------------------------------------------------------------------------
// Data publik
// ---------------------------------------------------------------------------
export async function fetchSummary(): Promise<PoolSummary> {
  if (isDemoMode()) {
    await sleep(350);
    const dons = getDemoPublicDonations();
    const exps = getDemoExpenses();
    const totalIn = sumAmounts(dons);
    const totalOut = sumAmounts(exps);
    return {
      total_in: totalIn,
      total_out: totalOut,
      current_balance: totalIn - totalOut,
    };
  }
  requireLive();
  const { data, error } = await getSupabase()
    .from("pool_summary")
    .select("*")
    .single();
  if (error) throw error;
  return data as PoolSummary;
}

export async function fetchPublicDonations(): Promise<PublicDonation[]> {
  if (isDemoMode()) {
    await sleep(350);
    return getDemoPublicDonations();
  }
  requireLive();
  const { data, error } = await getSupabase()
    .from("public_donations")
    .select("*")
    .order("donated_at", { ascending: false })
    .limit(500);
  if (error) throw error;
  return (data || []) as PublicDonation[];
}

export async function fetchExpenses(): Promise<Expense[]> {
  if (isDemoMode()) {
    await sleep(300);
    return [...getDemoExpenses()].sort(
      (a, b) => new Date(b.spent_at).getTime() - new Date(a.spent_at).getTime(),
    );
  }
  requireLive();
  const { data, error } = await getSupabase()
    .from("expenses")
    .select("*")
    .order("spent_at", { ascending: false });
  if (error) throw error;
  return (data || []) as Expense[];
}

export async function fetchPosts(): Promise<Post[]> {
  if (isDemoMode()) {
    await sleep(300);
    return [...getDemoPosts()].sort(
      (a, b) =>
        new Date(b.published_at).getTime() - new Date(a.published_at).getTime(),
    );
  }
  requireLive();
  const { data, error } = await getSupabase()
    .from("posts")
    .select("*")
    .order("published_at", { ascending: false });
  if (error) throw error;
  return (data || []) as Post[];
}

// ---------------------------------------------------------------------------
// Alur donasi
// ---------------------------------------------------------------------------
export async function generateUniqueCode(amount: number): Promise<number> {
  if (isDemoMode()) {
    await sleep(450);
    const taken = new Set(
      getDemoDonations()
        .filter(
          (d) =>
            d.status === "PENDING" &&
            d.amount === amount &&
            Date.now() - new Date(d.created_at).getTime() < 24 * 3600 * 1000,
        )
        .map((d) => d.unique_code),
    );
    let code = Math.floor(Math.random() * 899) + 100;
    let guard = 0;
    while (taken.has(code) && guard++ < 500) {
      code = Math.floor(Math.random() * 899) + 100;
    }
    return code;
  }
  requireLive();
  const { data, error } = await getSupabase().rpc("generate_unique_code", {
    p_amount: amount,
  });
  if (error) throw error;
  return Number(data);
}

export async function uploadProof(file: File): Promise<string> {
  if (isDemoMode()) {
    await sleep(500);
    return "/demo/nota-demo.svg";
  }
  requireLive();
  const ext = file.name.split(".").pop();
  const path = `proofs/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const supa = getSupabase();
  const { error } = await supa.storage
    .from("donation-assets")
    .upload(path, file);
  if (error) throw error;
  const { data } = supa.storage
    .from("donation-assets")
    .getPublicUrl(path);
  return data.publicUrl;
}

export async function submitDonation(input: DonationInput): Promise<void> {
  if (isDemoMode()) {
    await sleep(600);
    getDemoDonations().push({
      id: `demo-don-live-${Date.now()}`,
      donor_name: input.donorName,
      amount: input.amount,
      unique_code: input.uniqueCode,
      total_transfer: input.amount + input.uniqueCode,
      message: input.message,
      proof_url: input.proofUrl,
      status: "PENDING",
      created_at: new Date().toISOString(),
      verified_at: null,
    });
    return;
  }
  requireLive();
  const { error } = await getSupabase().from("donations").insert({
    donor_name: input.donorName,
    amount: input.amount,
    unique_code: input.uniqueCode,
    message: input.message,
    proof_url: input.proofUrl,
    status: "PENDING",
  });
  if (error) throw error;
}

export interface TrackLookup {
  amount: number;
  code: number;
}

/** Lacak donasi via nominal + kode unik (maks 7 hari terakhir). */
export async function checkDonation(
  lookup: TrackLookup,
): Promise<TrackResult | null> {
  if (isDemoMode()) {
    await sleep(500);
    const found = getDemoDonations()
      .filter(
        (d) =>
          d.amount === lookup.amount &&
          d.unique_code === lookup.code &&
          Date.now() - new Date(d.created_at).getTime() < 7 * 24 * 3600 * 1000,
      )
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      )[0];
    if (!found) return null;
    return {
      status: found.status,
      amount: found.amount,
      created_at: found.created_at,
      verified_at: found.verified_at,
    };
  }
  requireLive();
  const { data, error } = await getSupabase().rpc("check_donation_status", {
    p_amount: lookup.amount,
    p_unique_code: lookup.code,
  });
  if (error) {
    if (/check_donation_status|does not exist/i.test(error.message)) {
      throw new Error(
        "Fitur lacak donasi belum aktif: jalankan berkas migrasi supabase/migrations/002_track_donation.sql di Supabase SQL Editor.",
      );
    }
    throw error;
  }
  if (!data || (Array.isArray(data) && data.length === 0)) return null;
  const row = Array.isArray(data) ? data[0] : data;
  return {
    status: row.status,
    amount: Number(row.amount ?? lookup.amount),
    created_at: row.created_at,
    verified_at: row.verified_at ?? null,
  };
}

// ---------------------------------------------------------------------------
// Data & aksi admin
// ---------------------------------------------------------------------------
export async function fetchAllDonations(): Promise<Donation[]> {
  if (isDemoMode()) {
    await sleep(350);
    return [...getDemoDonations()].sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    );
  }
  requireLive();
  const { data, error } = await getSupabase()
    .from("donations")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data || []) as Donation[];
}

export async function setDonationStatus(
  id: string,
  status: DonationStatus,
): Promise<void> {
  if (isDemoMode()) {
    await sleep(300);
    const row = getDemoDonations().find((d) => d.id === id);
    if (row) {
      row.status = status;
      row.verified_at =
        status === "VERIFIED" ? new Date().toISOString() : null;
    }
    return;
  }
  requireLive();
  const { error } = await getSupabase()
    .from("donations")
    .update({ status })
    .eq("id", id);
  if (error) throw error;
}

export async function deleteRow(
  table: "donations" | "expenses" | "posts",
  id: string,
): Promise<void> {
  if (isDemoMode()) {
    await sleep(300);
    const store =
      table === "donations"
        ? getDemoDonations()
        : table === "expenses"
          ? getDemoExpenses()
          : getDemoPosts();
    const idx = store.findIndex((r) => r.id === id);
    if (idx >= 0) store.splice(idx, 1);
    return;
  }
  requireLive();
  const { error } = await getSupabase().from(table).delete().eq("id", id);
  if (error) throw error;
}

export interface ExpenseInput {
  title: string;
  description: string | null;
  amount: number;
  receiptUrl: string;
  spentAt: string;
}

export async function createExpense(input: ExpenseInput): Promise<void> {
  if (isDemoMode()) {
    await sleep(450);
    getDemoExpenses().push({
      id: `demo-exp-${Date.now()}`,
      title: input.title,
      description: input.description,
      amount: input.amount,
      receipt_image_url: input.receiptUrl,
      spent_at: input.spentAt,
      created_at: new Date().toISOString(),
    });
    return;
  }
  requireLive();
  const { error } = await getSupabase().from("expenses").insert({
    title: input.title,
    description: input.description,
    amount: input.amount,
    receipt_image_url: input.receiptUrl,
    spent_at: input.spentAt,
  });
  if (error) throw error;
}

export async function uploadAdminImage(
  file: File,
  folder: "receipts" | "posts",
): Promise<string> {
  if (isDemoMode()) {
    await sleep(500);
    return "/demo/nota-demo.svg";
  }
  requireLive();
  const ext = file.name.split(".").pop();
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const supa = getSupabase();
  const { error } = await supa.storage.from("donation-assets").upload(path, file);
  if (error) throw error;
  const { data } = supa.storage.from("donation-assets").getPublicUrl(path);
  return data.publicUrl;
}

export interface PostInput {
  title: string;
  content: string;
  coverUrl: string | null;
}

export async function createPost(input: PostInput): Promise<void> {
  if (isDemoMode()) {
    await sleep(450);
    getDemoPosts().push({
      id: `demo-post-${Date.now()}`,
      title: input.title,
      slug: `${input.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString(36)}`,
      content: input.content,
      cover_image_url: input.coverUrl,
      published_at: new Date().toISOString(),
    });
    return;
  }
  requireLive();
  const slug = `${input.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")}-${Date.now().toString(36)}`;
  const { error } = await getSupabase().from("posts").insert({
    title: input.title,
    slug,
    content: input.content,
    cover_image_url: input.coverUrl,
  });
  if (error) throw error;
}

// ---------------------------------------------------------------------------
// Sesi admin (Supabase Auth; mode demo menerima login apa pun)
// ---------------------------------------------------------------------------
export interface AdminSession {
  email: string;
  demo?: boolean;
}

let demoSession: AdminSession | null = null;

export async function getAdminSession(): Promise<AdminSession | null> {
  if (isDemoMode()) return demoSession;
  if (!hasSupabaseEnv()) return null;
  const { data } = await getSupabase().auth.getSession();
  if (!data.session?.user?.email) return null;
  return { email: data.session.user.email };
}

export async function signInAdmin(
  email: string,
  password: string,
): Promise<AdminSession> {
  if (isDemoMode()) {
    await sleep(600);
    if (!email || password.length < 4) {
      throw new Error("Mode demo: isi email apa pun & password minimal 4 karakter.");
    }
    demoSession = { email, demo: true };
    return demoSession;
  }
  requireLive();
  const { error } = await getSupabase().auth.signInWithPassword({
    email,
    password,
  });
  if (error) throw error;
  return { email };
}

export async function signOutAdmin(): Promise<void> {
  if (isDemoMode()) {
    demoSession = null;
    return;
  }
  await getSupabase().auth.signOut();
}
