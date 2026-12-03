"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDownToLine,
  ArrowUpRight,
  BadgeCheck,
  Clock3,
  Download,
  Landmark,
  Loader2,
  MessageCircleHeart,
  Search,
  Users,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateTime, formatRupiah } from "@/lib/format";
import { setDonationStatus, deleteRow } from "@/lib/data";
import type { Donation, DonationStatus } from "@/lib/types";

const PAGE_SIZE = 8;
const FILTERS: Array<{ id: DonationStatus | "ALL"; label: string }> = [
  { id: "ALL", label: "Semua" },
  { id: "PENDING", label: "Menunggu" },
  { id: "VERIFIED", label: "Terverifikasi" },
  { id: "REJECTED", label: "Ditolak" },
];

const STATUS_BADGE: Record<DonationStatus, string> = {
  PENDING: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  VERIFIED: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  REJECTED: "bg-red-500/15 text-red-600 dark:text-red-300",
};

export function AdminDonations({
  donations,
  busy,
  onChanged,
}: {
  donations: Donation[];
  busy?: boolean;
  onChanged: () => void;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<DonationStatus | "ALL">("ALL");
  const [page, setPage] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return donations.filter((d) => {
      if (filter !== "ALL" && d.status !== filter) return false;
      if (!q) return true;
      return (
        d.donor_name.toLowerCase().includes(q) ||
        String(d.amount).includes(q) ||
        String(d.unique_code).includes(q) ||
        (d.message || "").toLowerCase().includes(q)
      );
    });
  }, [donations, query, filter]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageRows = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  function reset() {
    setPage(0);
  }

  async function handleStatus(id: string, status: DonationStatus) {
    setBusyId(id);
    try {
      await setDonationStatus(id, status);
      onChanged();
    } catch (err) {
      alert((err as Error).message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Hapus donasi ini? Tindakan tidak dapat dibatalkan.")) return;
    setBusyId(id);
    try {
      await deleteRow("donations", id);
      onChanged();
    } catch (err) {
      alert((err as Error).message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleExportCsv() {
    setExporting(true);
    try {
      // Beri waktu render ikon spinner
      await new Promise((r) => setTimeout(r, 50));
      const headers = [
        "Tanggal Donasi",
        "Nama Donatur",
        "Nominal Pokok",
        "Kode Unik",
        "Total Transfer",
        "Status",
        "Tanggal Verifikasi",
        "Pesan",
        "Bukti Transfer",
      ];
      const esc = (v: string | number | null) =>
        `"${String(v ?? "").replace(/"/g, '""')}"`;
      const lines = [
        headers.map(esc).join(";"),
        ...filtered.map((d) =>
          [
            formatDateTime(d.created_at),
            d.donor_name,
            d.amount,
            d.unique_code,
            d.total_transfer,
            d.status,
            d.verified_at ? formatDateTime(d.verified_at) : "",
            d.message || "",
            d.proof_url || "",
          ]
            .map(esc)
            .join(";"),
        ),
      ];
      const blob = new Blob(["\uFEFF" + lines.join("\r\n")], {
        type: "text/csv;charset=utf-8",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `donasi-nfacare-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  }

  return (
    <div>
      {/* Toolbar */}
      <div className="mb-4 flex flex-wrap items-center gap-2.5">
        <div className="relative min-w-0 flex-1 sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              reset();
            }}
            placeholder="Cari nama / nominal / kode…"
            className="pl-9"
            aria-label="Cari donasi"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                setFilter(f.id);
                reset();
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                filter === f.id
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              {f.label}
              {f.id !== "ALL" && (
                <span className="ml-1.5 opacity-70">
                  {donations.filter((d) => d.status === f.id).length}
                </span>
              )}
            </button>
          ))}
        </div>
        <Button
          variant="outline"
          size="sm"
          className="ml-auto gap-1.5"
          onClick={handleExportCsv}
          disabled={exporting || filtered.length === 0}
        >
          {exporting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Download className="h-4 w-4" />
          )}
          Export CSV ({filtered.length})
        </Button>
      </div>

      {/* Daftar donasi */}
      <div className="overflow-hidden rounded-3xl border border-border/80 bg-card shadow-sm">
        {pageRows.length === 0 && busy ? (
          <div className="space-y-3 p-5">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-16 rounded-2xl" />
            ))}
          </div>
        ) : pageRows.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted-foreground">
            {donations.length === 0
              ? "Belum ada donasi masuk."
              : "Tidak ada hasil untuk filter/pencarian ini."}
          </p>
        ) : (
          <ul className="divide-y divide-border/70">
            <AnimatePresence initial={false}>
              {pageRows.map((d) => (
                <motion.li
                  key={d.id}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold">{d.donor_name}</p>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${STATUS_BADGE[d.status]}`}
                      >
                        {d.status}
                      </span>
                      {d.status === "PENDING" && (
                        <Badge variant="outline" className="gap-1 text-[10px]">
                          <Clock3 className="h-3 w-3" /> perlu aksi
                        </Badge>
                      )}
                    </div>
                    <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Wallet className="h-3.5 w-3.5" />
                        Pokok <b className="text-foreground tabular-nums">{formatRupiah(d.amount)}</b>
                      </span>
                      <span>
                        Kode <b className="font-mono text-foreground">+{d.unique_code}</b>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <ArrowDownToLine className="h-3.5 w-3.5 text-emerald-600" />
                        Total <b className="text-emerald-700 tabular-nums dark:text-emerald-400">{formatRupiah(d.total_transfer)}</b>
                      </span>
                    </p>
                    {d.message && (
                      <p className="mt-1.5 flex items-start gap-1.5 text-xs text-muted-foreground">
                        <MessageCircleHeart className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary/70" />
                        {d.message}
                      </p>
                    )}
                    <p className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground/80">
                      <span>Dibuat {formatDateTime(d.created_at)}</span>
                      {d.verified_at && (
                        <span className="inline-flex items-center gap-1">
                          <BadgeCheck className="h-3 w-3 text-emerald-600" />
                          {formatDateTime(d.verified_at)}
                        </span>
                      )}
                      {d.proof_url && (
                        <a
                          href={d.proof_url}
                          target="_blank"
                          rel="noreferrer"
                          className="font-semibold text-primary underline-offset-2 hover:underline"
                        >
                          Bukti transfer
                        </a>
                      )}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {d.status !== "VERIFIED" && (
                      <Button
                        size="sm"
                        className="gap-1.5"
                        disabled={busyId === d.id}
                        onClick={() => handleStatus(d.id, "VERIFIED")}
                      >
                        <BadgeCheck className="h-4 w-4" /> Approve
                      </Button>
                    )}
                    {d.status !== "REJECTED" && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="gap-1.5 text-amber-700 dark:text-amber-300"
                        disabled={busyId === d.id}
                        onClick={() => handleStatus(d.id, "REJECTED")}
                      >
                        <ArrowUpRight className="h-4 w-4" /> Tolak
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-destructive hover:bg-destructive/10"
                      disabled={busyId === d.id}
                      onClick={() => handleDelete(d.id)}
                    >
                      Hapus
                    </Button>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>

      {/* Pagination */}
      {pageCount > 1 && (
        <div className="mt-4 flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page === 0}
            onClick={() => setPage((p) => p - 1)}
          >
            Sebelumnya
          </Button>
          <span className="text-xs font-semibold text-muted-foreground">
            Hal. {page + 1} / {pageCount}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= pageCount - 1}
            onClick={() => setPage((p) => p + 1)}
          >
            Berikutnya
          </Button>
        </div>
      )}
      <p className="mt-3 text-center text-[11px] text-muted-foreground">
        <Users className="mr-1 inline h-3 w-3" />
        {filtered.length} dari {donations.length} donasi ·{" "}
        <Landmark className="mr-1 inline h-3 w-3" />
        Cocokkan total transfer dengan mutasi rekening sebelum approve.
      </p>
    </div>
  );
}
