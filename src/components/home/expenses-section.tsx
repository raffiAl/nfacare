"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Receipt, ReceiptText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDate, formatRupiah } from "@/lib/format";
import type { Expense } from "@/lib/types";

const PAGE_SIZE = 6;

export function ExpensesSection({ expenses }: { expenses: Expense[] }) {
  const [visible, setVisible] = useState(PAGE_SIZE);
  const rows = expenses.slice(0, visible);

  return (
    <section
      id="riwayat-pengeluaran"
      className="border-y border-border/60 bg-muted/40"
    >
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.45 }}
        >
          <div className="mb-5">
            <h2 className="flex items-center gap-2 text-xl font-extrabold tracking-tight">
              <Receipt className="h-5 w-5 text-primary" />
              Riwayat Pengeluaran &amp; Nota
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Setiap penyaluran dana wajib disertai foto nota yang dapat
              diperiksa publik.
            </p>
          </div>

          {expenses.length === 0 ? (
            <p className="rounded-3xl border border-border/80 bg-card p-8 text-center text-sm text-muted-foreground">
              Belum ada catatan pengeluaran dana.
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {rows.map((exp) => (
                <article
                  key={exp.id}
                  className="group flex flex-col rounded-3xl border border-border/80 bg-card p-5 shadow-sm transition-shadow hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-bold leading-snug">{exp.title}</p>
                    <span className="whitespace-nowrap rounded-lg bg-amber-500/10 px-2.5 py-1 text-xs font-extrabold tabular-nums text-amber-700 dark:text-amber-300">
                      -{formatRupiah(exp.amount)}
                    </span>
                  </div>
                  {exp.description && (
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                      {exp.description}
                    </p>
                  )}
                  <div className="mt-auto flex items-center justify-between gap-2 pt-4 text-[11px] text-muted-foreground">
                    <span>{formatDate(exp.spent_at)}</span>
                    <a
                      href={exp.receipt_image_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1.5 font-semibold text-foreground transition-colors hover:border-primary/50 hover:text-primary"
                    >
                      <ReceiptText className="h-3.5 w-3.5" />
                      Lihat Nota
                    </a>
                  </div>
                </article>
              ))}
            </div>
          )}

          {expenses.length > visible && (
            <div className="mt-5 text-center">
              <Button variant="outline" onClick={() => setVisible((v) => v + PAGE_SIZE)}>
                Muat {Math.min(PAGE_SIZE, expenses.length - visible)} pengeluaran lagi
              </Button>
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
}
