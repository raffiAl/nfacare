"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useMemo } from "react";
import { motion } from "framer-motion";
import { LineChart } from "lucide-react";
import { formatCompact, formatRupiah } from "@/lib/format";
import { buildMonthlySeries } from "@/lib/stats";
import type { Expense, PublicDonation } from "@/lib/types";

interface MonthlyChartProps {
  donations: PublicDonation[];
  expenses: Expense[];
}

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-border bg-popover px-3.5 py-2.5 text-popover-foreground shadow-lg">
      <p className="text-xs font-bold">{label}</p>
      {payload.map((p) => (
        <p key={p.name} className="mt-1 flex items-center gap-2 text-xs">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ background: p.color }}
          />
          <span className="text-muted-foreground">{p.name}:</span>
          <span className="font-bold tabular-nums">{formatRupiah(p.value)}</span>
        </p>
      ))}
    </div>
  );
}

export function MonthlyChart({ donations, expenses }: MonthlyChartProps) {
  const data = useMemo(
    () => buildMonthlySeries(donations, expenses, 12),
    [donations, expenses],
  );

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.45 }}
      >
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-extrabold tracking-tight">
              <LineChart className="h-5 w-5 text-primary" />
              Arus Kas 12 Bulan Terakhir
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Perbandingan donasi terverifikasi vs dana yang disalurkan setiap
              bulan.
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs font-semibold">
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-md bg-[var(--chart-1)]" />
              Donasi masuk
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-md bg-[var(--chart-3)]" />
              Penyaluran
            </span>
          </div>
        </div>

        <div className="rounded-3xl border border-border/80 bg-card p-4 shadow-sm sm:p-6">
          <div className="h-64 w-full sm:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
                <CartesianGrid
                  vertical={false}
                  strokeDasharray="3 3"
                  stroke="var(--border)"
                />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                  interval="preserveStartEnd"
                />
                <YAxis
                  tickFormatter={(v: number) => formatCompact(v)}
                  tickLine={false}
                  axisLine={false}
                  width={44}
                  tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                />
                <Tooltip
                  content={<ChartTooltip />}
                  cursor={{ fill: "var(--muted)", opacity: 0.35 }}
                />
                <Bar
                  dataKey="masuk"
                  name="Donasi masuk"
                  fill="var(--chart-1)"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={26}
                />
                <Bar
                  dataKey="keluar"
                  name="Penyaluran"
                  fill="var(--chart-3)"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={26}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
