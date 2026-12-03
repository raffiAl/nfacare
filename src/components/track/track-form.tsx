"use client";

import { useState } from "react";
import {
  BadgeCheck,
  Clock3,
  Loader2,
  Search,
  SearchX,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatDateTime, formatRupiah } from "@/lib/format";
import { checkDonation } from "@/lib/data";
import type { TrackResult } from "@/lib/types";

const STATUS_META: Record<
  string,
  { label: string; desc: string; icon: React.ReactNode; classes: string }
> = {
  PENDING: {
    label: "Menunggu Verifikasi",
    desc: "Donasi kamu sudah tercatat. Admin akan mencocokkan mutasi rekening — biasanya selesai dalam 1×24 jam.",
    icon: <Clock3 className="h-7 w-7" />,
    classes:
      "border-amber-400/40 bg-amber-400/10 text-amber-700 dark:text-amber-300",
  },
  VERIFIED: {
    label: "Terverifikasi",
    desc: "Donasi kamu sudah dicocokkan dengan mutasi rekening dan masuk ke kas terbuka. Jazakallahu khairan!",
    icon: <BadgeCheck className="h-7 w-7" />,
    classes:
      "border-emerald-400/40 bg-emerald-400/10 text-emerald-700 dark:text-emerald-300",
  },
  REJECTED: {
    label: "Ditolak Admin",
    desc: "Nominal yang masuk tidak cocok dengan total (nominal + kode unik). Silakan hubungi admin atau kirim ulang donasi.",
    icon: <XCircle className="h-7 w-7" />,
    classes: "border-red-400/40 bg-red-400/10 text-red-600 dark:text-red-300",
  },
};

export function TrackForm({
  prefill,
  onChecked,
}: {
  prefill?: { amount: number; code: number } | null;
  onChecked?: (result: TrackResult | null | "empty") => void;
}) {
  const [amountRaw, setAmountRaw] = useState(
    prefill
      ? new Intl.NumberFormat("id-ID").format(prefill.amount)
      : "",
  );
  const [codeRaw, setCodeRaw] = useState(prefill ? String(prefill.code) : "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<TrackResult | null | "empty">(null);

  async function handleCheck(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setResult(null);

    const amount = Number(amountRaw.replace(/\D/g, "")) || 0;
    const code = Number(codeRaw.replace(/\D/g, "")) || 0;
    if (amount <= 0 || code <= 0) {
      setError("Isi nominal donasi dan kode unik dulu ya.");
      return;
    }

    setLoading(true);
    try {
      const res = await checkDonation({ amount, code });
      setResult(res ?? "empty");
      onChecked?.(res ?? "empty");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  const meta = result && result !== "empty" ? STATUS_META[result.status] : null;

  return (
    <div className="space-y-4">
      <form onSubmit={handleCheck} className="space-y-4">
        <div className="grid grid-cols-[1.4fr_1fr] gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="track-nominal" className="text-xs font-bold">
              Nominal pokok
            </Label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-muted-foreground">
                Rp
              </span>
              <Input
                id="track-nominal"
                inputMode="numeric"
                placeholder="50.000"
                value={amountRaw}
                onChange={(e) =>
                  setAmountRaw(
                    new Intl.NumberFormat("id-ID").format(
                      Number(e.target.value.replace(/\D/g, "")) || 0,
                    ),
                  )
                }
                className="pl-9 font-semibold tabular-nums"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="track-kode" className="text-xs font-bold">
              Kode unik
            </Label>
            <Input
              id="track-kode"
              inputMode="numeric"
              placeholder="123"
              value={codeRaw}
              onChange={(e) =>
                setCodeRaw(e.target.value.replace(/\D/g, "").slice(0, 3))
              }
              className="font-mono font-bold"
            />
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs font-medium text-destructive"
          >
            {error}
          </p>
        )}

        <Button type="submit" className="w-full gap-2" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Mencari…
            </>
          ) : (
            <>
              <Search className="h-4 w-4" /> Cek Status Donasi
            </>
          )}
        </Button>
      </form>

      {result === "empty" && (
        <div className="rounded-2xl border border-border bg-muted/60 p-4 text-center">
          <SearchX className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="mt-2 text-sm font-bold">Tidak ditemukan</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Pastikan nominal &amp; kode unik sudah benar, dan donasi dibuat
            maksimal 7 hari terakhir.
          </p>
        </div>
      )}

      {meta && result !== "empty" && result && (
        <div className={`rounded-2xl border p-4 ${meta.classes}`}>
          <div className="flex items-center gap-3">
            {meta.icon}
            <div>
              <p className="text-sm font-extrabold">{meta.label}</p>
              <p className="text-xs font-semibold tabular-nums">
                {formatRupiah(result.amount)} · diajukan{" "}
                {formatDateTime(result.created_at)}
              </p>
            </div>
          </div>
          <p className="mt-2.5 text-xs leading-relaxed opacity-90">
            {meta.desc}
          </p>
        </div>
      )}
    </div>
  );
}
