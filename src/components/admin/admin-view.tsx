"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Clock3,
  LogOut,
  RefreshCw,
  Sparkles,
  TrendingUp,
  Wallet,
  Wallet2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AdminLogin } from "./admin-login";
import { AdminDonations } from "./admin-donations";
import { AdminExpenses } from "./admin-expenses";
import { AdminPosts } from "./admin-posts";
import { MonthlyChart } from "@/components/home/monthly-chart";
import {
  fetchAllDonations,
  fetchExpenses,
  fetchPosts,
  getAdminSession,
  isDemoMode,
  signOutAdmin,
  type AdminSession,
} from "@/lib/data";
import type { Donation, Expense, Post } from "@/lib/types";
import { sumAmounts } from "@/lib/stats";

function isToday(iso: string | null): boolean {
  if (!iso) return false;
  const d = new Date(iso);
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}

function StatCard({
  label,
  value,
  hint,
  icon,
  accent,
}: {
  label: string;
  value: string;
  hint: string;
  icon: React.ReactNode;
  accent: "emerald" | "amber" | "slate" | "teal";
}) {
  const accents: Record<string, string> = {
    emerald: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
    amber: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
    slate: "bg-slate-500/12 text-slate-700 dark:text-slate-300",
    teal: "bg-teal-500/12 text-teal-700 dark:text-teal-300",
  };
  return (
    <div className="rounded-3xl border border-border/80 bg-card p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
        <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${accents[accent]}`}>
          {icon}
        </span>
      </div>
      <p className="mt-2 text-2xl font-extrabold tabular-nums tracking-tight">
        {value}
      </p>
      <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
        {hint}
      </p>
    </div>
  );
}

function AdminShell({
  session,
  onLogout,
  dataKey,
}: {
  session: AdminSession;
  onLogout: () => void;
  dataKey: string;
}) {
  const [donations, setDonations] = useState<Donation[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("ringkasan");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [dons, exps, pst] = await Promise.all([
        fetchAllDonations(),
        fetchExpenses(),
        fetchPosts(),
      ]);
      setDonations(dons);
      setExpenses(exps);
      setPosts(pst);
    } catch (err) {
      setError(
        (err as Error).message ||
          "Gagal memuat data admin. Pastikan email akun sesuai fungsi is_admin().",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load, dataKey]);

  const stats = useMemo(() => {
    const verified = donations.filter((d) => d.status === "VERIFIED");
    const pending = donations.filter((d) => d.status === "PENDING");
    const verifiedToday = verified.filter((d) => isToday(d.verified_at));
    const totalIn = sumAmounts(verified);
    const totalOut = sumAmounts(expenses);
    return {
      pendingCount: pending.length,
      verifiedTodayCount: verifiedToday.length,
      totalIn,
      totalOut,
      balance: totalIn - totalOut,
      donorCount: new Set(verified.map((d) => d.donor_name)).size,
    };
  }, [donations, expenses]);

  const publicShape = useMemo(
    () =>
      donations
        .filter((d) => d.status === "VERIFIED")
        .map((d) => ({
          id: d.id,
          donor_name: d.donor_name,
          amount: d.amount,
          message: d.message,
          donated_at: d.verified_at ?? d.created_at,
        })),
    [donations],
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-5">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Dashboard Admin
          </h1>
          <p className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
            Login sebagai <b className="text-foreground">{session.email}</b>
            {session.demo && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/15 px-2 py-0.5 font-bold text-amber-700 dark:text-amber-300">
                <Sparkles className="h-3 w-3" /> demo
              </span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={load} className="gap-1.5">
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={async () => {
              await signOutAdmin();
              onLogout();
            }}
            className="gap-1.5"
          >
            <LogOut className="h-4 w-4" /> Keluar
          </Button>
        </div>
      </div>

      {error ? (
        <div
          role="alert"
          className="mt-6 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
        >
          {error}
        </div>
      ) : (
        <Tabs value={tab} onValueChange={setTab} className="mt-6">
          <TabsList className="h-auto w-full justify-start overflow-x-auto rounded-2xl p-1.5 scroll-slim">
            <TabsTrigger value="ringkasan" className="rounded-xl px-4 py-2 text-sm font-bold">
              Ringkasan
            </TabsTrigger>
            <TabsTrigger value="donasi" className="rounded-xl px-4 py-2 text-sm font-bold">
              Donasi ({donations.length})
              {stats.pendingCount > 0 && (
                <span className="ml-1.5 rounded-full bg-amber-500 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                  {stats.pendingCount}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="pengeluaran" className="rounded-xl px-4 py-2 text-sm font-bold">
              Pengeluaran ({expenses.length})
            </TabsTrigger>
            <TabsTrigger value="berita" className="rounded-xl px-4 py-2 text-sm font-bold">
              Berita ({posts.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="ringkasan" className="mt-5 space-y-6">
            {loading && donations.length === 0 ? (
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {[0, 1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-32 rounded-3xl" />
                  ))}
                </div>
                <Skeleton className="h-72 rounded-3xl" />
              </div>
            ) : (
              <>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                label="Menunggu Verifikasi"
                value={String(stats.pendingCount)}
                hint="Donasi PENDING yang perlu dicocokkan dengan mutasi."
                icon={<Clock3 className="h-5 w-5" />}
                accent="amber"
              />
              <StatCard
                label="Terverifikasi Hari Ini"
                value={String(stats.verifiedTodayCount)}
                hint="Donasi yang disetujui pada hari ini."
                icon={<TrendingUp className="h-5 w-5" />}
                accent="teal"
              />
              <StatCard
                label="Saldo Kas Saat Ini"
                value={new Intl.NumberFormat("id-ID", {
                  style: "currency",
                  currency: "IDR",
                  maximumFractionDigits: 0,
                }).format(stats.balance)}
                hint="Masuk terverifikasi − total pengeluaran."
                icon={<Wallet2 className="h-5 w-5" />}
                accent="emerald"
              />
              <StatCard
                label="Donatur Berbeda"
                value={String(stats.donorCount)}
                hint="Termasuk yang menyamarkan nama (Hamba Allah)."
                icon={<Wallet className="h-5 w-5" />}
                accent="slate"
              />
                </div>
                <MonthlyChart donations={publicShape} expenses={expenses} />
              </>
            )}
          </TabsContent>

          <TabsContent value="donasi" className="mt-5">
            <AdminDonations donations={donations} busy={loading} onChanged={load} />
          </TabsContent>

          <TabsContent value="pengeluaran" className="mt-5">
            <AdminExpenses expenses={expenses} busy={loading} onChanged={load} />
          </TabsContent>

          <TabsContent value="berita" className="mt-5">
            <AdminPosts posts={posts} busy={loading} onChanged={load} />
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}

export function AdminView({ dataKey }: { dataKey: string }) {
  const [session, setSession] = useState<AdminSession | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getAdminSession().then((s) => {
      if (active) {
        setSession(s);
        setAuthLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [dataKey]);

  if (authLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-20 text-center text-sm text-muted-foreground sm:px-6">
        Memeriksa sesi admin…
      </div>
    );
  }

  if (!session) {
    return (
      <AdminLogin
        onLoggedIn={(email) => setSession({ email, demo: isDemoMode() })}
        isDemo={isDemoMode()}
      />
    );
  }

  return (
    <AdminShell
      session={session}
      dataKey={dataKey}
      onLogout={() => setSession(null)}
    />
  );
}
