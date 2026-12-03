"use client";

import { motion } from "framer-motion";
import {
  ArrowDownToLine,
  ArrowUpRight,
  FileSearch,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { AnimatedCount, AnimatedRupiah } from "@/components/site/animated-number";
import type { PoolSummary } from "@/lib/types";
import { countAnonim } from "@/lib/stats";
import type { PublicDonation } from "@/lib/types";

interface HeroProps {
  summary: PoolSummary | null;
  donations: PublicDonation[];
  onDonate: () => void;
  onTrack: () => void;
}

export function Hero({ summary, donations, onDonate, onTrack }: HeroProps) {
  const totalIn = summary?.total_in ?? 0;
  const totalOut = summary?.total_out ?? 0;
  const ratio = totalIn > 0 ? Math.min(100, (totalOut / totalIn) * 100) : 0;
  const donors = donations.length + countAnonim(donations);

  return (
    <section className="hero-glow relative overflow-hidden border-b border-border/60">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:py-20">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
        >
          <p className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3.5 py-1.5 text-xs font-bold text-primary">
            <Sparkles className="h-3.5 w-3.5" />
            Audit terbuka 24/7 — tanpa perlu login
          </p>
          <h1 className="mt-5 text-4xl font-extrabold leading-[1.12] tracking-tight sm:text-5xl">
            Kas donasi yang bisa
            <span className="bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent dark:from-emerald-400 dark:to-teal-300">
              {" "}
              dipantau siapa saja
            </span>
            , kapan saja.
          </h1>
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted-foreground sm:text-base">
            Satu kantong dana bersama. Setiap rupiah yang masuk diverifikasi
            manual lewat kode unik, dan setiap penyaluran disertai bukti nota
            yang dapat dilihat publik.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Button size="lg" className="gap-2 text-[15px]" onClick={onDonate}>
              <HeartHandshake className="h-5 w-5" />
              Donasi Sekarang
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="gap-2 text-[15px]"
              onClick={onTrack}
            >
              <FileSearch className="h-5 w-5" />
              Lacak Donasi Saya
            </Button>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-4 w-4 text-primary" />
              <AnimatedCount value={donors} /> donatur terverifikasi
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-primary" />
              Verifikasi manual via kode unik
            </span>
          </div>
        </motion.div>

        {/* Kartu saldo utama */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.12, ease: "easeOut" }}
          className="relative"
        >
          <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-emerald-500/15 via-teal-500/10 to-transparent blur-xl" />
          <div className="relative rounded-3xl border border-border/80 bg-card p-6 shadow-xl shadow-emerald-900/5 sm:p-7">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Saldo kas saat ini
            </p>
            <p className="mt-2 text-4xl font-extrabold tracking-tight text-primary sm:text-[2.6rem]">
              <AnimatedRupiah value={summary?.current_balance ?? 0} />
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-emerald-500/10 px-4 py-3">
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
                  <ArrowDownToLine className="h-3.5 w-3.5" /> Donasi masuk
                </p>
                <p className="mt-1 text-base font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
                  <AnimatedRupiah value={totalIn} />
                </p>
              </div>
              <div className="rounded-2xl bg-amber-500/10 px-4 py-3">
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-amber-700 dark:text-amber-300">
                  <ArrowUpRight className="h-3.5 w-3.5" /> Tersalurkan
                </p>
                <p className="mt-1 text-base font-bold tabular-nums text-amber-700 dark:text-amber-300">
                  <AnimatedRupiah value={totalOut} />
                </p>
              </div>
            </div>

            <div className="mt-5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-muted-foreground">
                  Rasio penyaluran
                </span>
                <span className="font-bold tabular-nums">
                  {ratio.toFixed(1).replace(".", ",")}%
                </span>
              </div>
              <Progress value={ratio} className="mt-2 h-2.5" />
              <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
                Porsi dana yang telah tersalurkan ke program, sisanya dijaga
                untuk kebutuhan darurat.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
