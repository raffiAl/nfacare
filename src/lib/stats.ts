import { MONTH_NAMES, monthKey } from "./format";
import type { MonthlyPoint, PublicDonation, TopDonor } from "./types";

type DatedAmount = { donated_at: string; amount: number };
type SpentAmount = { spent_at: string; amount: number };

/** Rangkaian 12 bulan terakhir: pemasukan terverifikasi vs penyaluran. */
export function buildMonthlySeries(
  donations: DatedAmount[],
  expenses: SpentAmount[],
  months = 12,
): MonthlyPoint[] {
  const now = new Date();
  const keys: string[] = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    keys.push(monthKey(d));
  }
  const map = new Map<string, MonthlyPoint>(
    keys.map((k) => [
      k,
      {
        key: k,
        label: `${MONTH_NAMES[Number(k.slice(5)) - 1]} '${k.slice(2, 4)}`,
        masuk: 0,
        keluar: 0,
      },
    ]),
  );
  for (const d of donations) {
    const point = map.get((d.donated_at || "").slice(0, 7));
    if (point) point.masuk += Number(d.amount || 0);
  }
  for (const e of expenses) {
    const point = map.get((e.spent_at || "").slice(0, 7));
    if (point) point.keluar += Number(e.amount || 0);
  }
  return keys.map((k) => map.get(k)!);
}

const ANON_NAMES = new Set(["hamba allah", "anonim", "anonymous", "hambaallah"]);

/** Donatur teratas (anonim tidak ikut diranking). */
export function topDonors(donations: PublicDonation[], limit = 5): TopDonor[] {
  const map = new Map<string, TopDonor>();
  for (const d of donations) {
    if (ANON_NAMES.has((d.donor_name || "").trim().toLowerCase())) continue;
    const cur = map.get(d.donor_name) ?? { name: d.donor_name, total: 0, count: 0 };
    cur.total += Number(d.amount || 0);
    cur.count += 1;
    map.set(d.donor_name, cur);
  }
  return [...map.values()].sort((a, b) => b.total - a.total).slice(0, limit);
}

export function countAnonim(donations: PublicDonation[]): number {
  return donations.filter((d) =>
    ANON_NAMES.has((d.donor_name || "").trim().toLowerCase()),
  ).length;
}

export function sumAmounts(rows: { amount: number }[]): number {
  return rows.reduce((acc, r) => acc + Number(r.amount || 0), 0);
}
