"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { HandCoins, MessageCircleHeart, Search, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatRupiah } from "@/lib/format";
import { topDonors } from "@/lib/stats";
import type { PublicDonation } from "@/lib/types";

const PAGE_SIZE = 10;

export function DonationsSection({ donations }: { donations: PublicDonation[] }) {
  const [query, setQuery] = useState("");
  const [visible, setVisible] = useState(PAGE_SIZE);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return donations;
    return donations.filter(
      (d) =>
        d.donor_name.toLowerCase().includes(q) ||
        (d.message || "").toLowerCase().includes(q),
    );
  }, [donations, query]);

  const visibleRows = filtered.slice(0, visible);
  const top = useMemo(() => topDonors(donations, 5), [donations]);

  return (
    <section id="donatur" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.45 }}
        className="grid gap-8 lg:grid-cols-[1.6fr_1fr]"
      >
        <div>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-xl font-extrabold tracking-tight">
                <HandCoins className="h-5 w-5 text-primary" />
                Donasi Terverifikasi
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Hanya donasi yang telah dicocokkan dengan mutasi rekening yang
                ditampilkan.
              </p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setVisible(PAGE_SIZE);
                }}
                placeholder="Cari nama donatur / pesan…"
                className="pl-9"
                aria-label="Cari donatur"
              />
            </div>
          </div>

          <div className="overflow-hidden rounded-3xl border border-border/80 bg-card shadow-sm">
            {visibleRows.length === 0 ? (
              <p className="p-8 text-center text-sm text-muted-foreground">
                {donations.length === 0
                  ? "Belum ada donasi terverifikasi. Jadilah yang pertama!"
                  : "Tidak ada donatur yang cocok dengan pencarian."}
              </p>
            ) : (
              <ul className="divide-y divide-border/70">
                <AnimatePresence initial={false}>
                  {visibleRows.map((d) => (
                    <motion.li
                      key={d.id}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex items-start justify-between gap-4 px-5 py-4"
                    >
                      <div className="min-w-0">
                        <p className="flex items-center gap-2 text-sm font-bold">
                          {d.donor_name}
                          {(d.donor_name || "").toLowerCase() === "hamba allah" && (
                            <Badge variant="secondary" className="text-[10px]">
                              Anonim
                            </Badge>
                          )}
                        </p>
                        {d.message && (
                          <p className="mt-1 flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
                            <MessageCircleHeart className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary/70" />
                            {d.message}
                          </p>
                        )}
                        <p className="mt-1 text-[11px] text-muted-foreground/80">
                          {formatDate(d.donated_at)}
                        </p>
                      </div>
                      <span className="whitespace-nowrap text-sm font-extrabold tabular-nums text-emerald-600 dark:text-emerald-400">
                        +{formatRupiah(d.amount)}
                      </span>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            )}
          </div>

          {filtered.length > visible && (
            <div className="mt-4 text-center">
              <Button variant="outline" onClick={() => setVisible((v) => v + PAGE_SIZE)}>
                Tampilkan lebih banyak ({filtered.length - visible} lagi)
              </Button>
            </div>
          )}
        </div>

        {/* Donatur teratas */}
        <aside className="h-fit rounded-3xl border border-border/80 bg-card p-5 shadow-sm lg:sticky lg:top-24">
          <p className="flex items-center gap-2 text-sm font-extrabold">
            <Users className="h-4 w-4 text-primary" />
            Donatur Paling Gigih
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Berdasarkan total akumulasi donasi terverifikasi.
          </p>
          {top.length === 0 ? (
            <p className="mt-4 text-xs text-muted-foreground">
              Belum ada data donatur.
            </p>
          ) : (
            <ol className="mt-4 space-y-3">
              {top.map((t, i) => (
                <li key={t.name} className="flex items-center gap-3">
                  <span
                    className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-extrabold ${
                      i === 0
                        ? "bg-amber-400/20 text-amber-600 dark:text-amber-300"
                        : i === 1
                          ? "bg-slate-400/20 text-slate-600 dark:text-slate-300"
                          : i === 2
                            ? "bg-orange-400/20 text-orange-600 dark:text-orange-300"
                            : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{t.name}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {t.count}x donasi
                    </p>
                  </div>
                  <span className="text-xs font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                    {formatRupiah(t.total)}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </aside>
      </motion.div>
    </section>
  );
}
