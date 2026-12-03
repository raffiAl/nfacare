"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Hero } from "./hero";
import { MonthlyChart } from "./monthly-chart";
import { DonationsSection } from "./donations-section";
import { ExpensesSection } from "./expenses-section";
import { PostsSection } from "./posts-section";
import {
  fetchExpenses,
  fetchPosts,
  fetchPublicDonations,
  fetchSummary,
} from "@/lib/data";
import type { Expense, PoolSummary, Post, PublicDonation } from "@/lib/types";

interface HomeViewProps {
  onDonate: () => void;
  onTrack: () => void;
  /** Berubah saat toggle demo/live diklik agar data dimuat ulang. */
  dataKey: string;
}

interface HomeState {
  loading: boolean;
  error: string;
  summary: PoolSummary | null;
  donations: PublicDonation[];
  expenses: Expense[];
  posts: Post[];
}

export function HomeView({ onDonate, onTrack, dataKey }: HomeViewProps) {
  const [state, setState] = useState<HomeState>({
    loading: true,
    error: "",
    summary: null,
    donations: [],
    expenses: [],
    posts: [],
  });

  const load = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: "" }));
    try {
      const [summary, donations, expenses, posts] = await Promise.all([
        fetchSummary(),
        fetchPublicDonations(),
        fetchExpenses(),
        fetchPosts(),
      ]);
      setState({
        loading: false,
        error: "",
        summary,
        donations,
        expenses,
        posts,
      });
    } catch (err) {
      setState((s) => ({
        ...s,
        loading: false,
        error:
          (err as Error).message ||
          "Gagal memuat data transparansi. Coba lagi sebentar.",
      }));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load, dataKey]);

  if (state.loading) {
    return (
      <div aria-busy="true" aria-label="Memuat data transparansi">
        <div className="hero-glow">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:py-20">
            <div className="space-y-5">
              <Skeleton className="h-8 w-64 rounded-full" />
              <Skeleton className="h-14 w-full max-w-lg" />
              <Skeleton className="h-14 w-full max-w-lg" />
              <div className="flex gap-3 pt-2">
                <Skeleton className="h-12 w-44 rounded-xl" />
                <Skeleton className="h-12 w-44 rounded-xl" />
              </div>
            </div>
            <Skeleton className="h-80 rounded-3xl" />
          </div>
        </div>
        <div className="mx-auto max-w-6xl space-y-4 px-4 py-12 sm:px-6">
          <Skeleton className="h-7 w-72" />
          <Skeleton className="h-72 rounded-3xl" />
          <Skeleton className="h-7 w-64" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Skeleton className="h-36 rounded-3xl" />
            <Skeleton className="h-36 rounded-3xl" />
            <Skeleton className="h-36 rounded-3xl" />
          </div>
        </div>
      </div>
    );
  }

  if (state.error) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-300">
          <AlertTriangle className="h-7 w-7" />
        </span>
        <h2 className="mt-4 text-lg font-extrabold">Gagal memuat data</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {state.error}
        </p>
        <Button onClick={load} className="mt-5 gap-2">
          <RefreshCw className="h-4 w-4" /> Coba Lagi
        </Button>
      </div>
    );
  }

  return (
    <>
      <Hero
        summary={state.summary}
        donations={state.donations}
        onDonate={onDonate}
        onTrack={onTrack}
      />
      <MonthlyChart donations={state.donations} expenses={state.expenses} />
      <DonationsSection donations={state.donations} />
      <ExpensesSection expenses={state.expenses} />
      <PostsSection posts={state.posts} />
    </>
  );
}
