"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { ImagePlus, Loader2, PlusCircle, Receipt, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { formatDate, formatRupiah } from "@/lib/format";
import { createExpense, deleteRow, uploadAdminImage } from "@/lib/data";
import type { Expense } from "@/lib/types";

export function AdminExpenses({
  expenses,
  busy,
  onChanged,
}: {
  expenses: Expense[];
  busy?: boolean;
  onChanged: () => void;
}) {
  const { toast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState("");
  const [amountRaw, setAmountRaw] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [desc, setDesc] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const amount = Number(amountRaw.replace(/\D/g, "")) || 0;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!title.trim() || amount <= 0 || !file) {
      setError("Judul, nominal, dan foto nota wajib diisi.");
      return;
    }
    setLoading(true);
    try {
      const receiptUrl = await uploadAdminImage(file, "receipts");
      await createExpense({
        title: title.trim(),
        description: desc.trim() || null,
        amount,
        receiptUrl,
        spentAt: date,
      });
      toast({ description: "Pengeluaran & bukti nota berhasil dicatat." });
      setTitle("");
      setAmountRaw("");
      setDesc("");
      setFile(null);
      if (fileRef.current) fileRef.current.value = "";
      onChanged();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Hapus catatan pengeluaran ini?")) return;
    try {
      await deleteRow("expenses", id);
      toast({ description: "Pengeluaran dihapus." });
      onChanged();
    } catch (err) {
      toast({
        variant: "destructive",
        description: (err as Error).message,
      });
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="h-fit rounded-3xl border border-border/80 bg-card p-5 shadow-sm"
      >
        <h3 className="flex items-center gap-2 text-sm font-extrabold">
          <PlusCircle className="h-4 w-4 text-primary" />
          Catat Pengeluaran Baru
        </h3>

        {error && (
          <p
            role="alert"
            className="mt-3 rounded-xl border border-destructive/30 bg-destructive/10 p-2.5 text-xs font-medium text-destructive"
          >
            {error}
          </p>
        )}

        <div className="mt-4 space-y-3.5">
          <div className="space-y-1.5">
            <Label className="text-xs font-bold">Judul *</Label>
            <Input
              placeholder="Pembelian Paket Sembako"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={120}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-bold">Nominal (Rp) *</Label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-muted-foreground">
                  Rp
                </span>
                <Input
                  inputMode="numeric"
                  placeholder="250.000"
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
              <Label className="text-xs font-bold">Tanggal *</Label>
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-bold">Keterangan</Label>
            <Textarea
              rows={2}
              placeholder="50 paket untuk 50 keluarga…"
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              maxLength={300}
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-bold">Foto Nota *</Label>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border px-3 py-5 text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
            >
              {file ? (
                <>
                  <Receipt className="h-4 w-4 text-primary" />
                  <span className="max-w-[180px] truncate font-semibold">
                    {file.name}
                  </span>
                </>
              ) : (
                <>
                  <ImagePlus className="h-4 w-4" />
                  Unggah foto nota/kwitansi
                </>
              )}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Menyimpan…
              </>
            ) : (
              "Simpan Pengeluaran"
            )}
          </Button>
        </div>
      </form>

      {/* Daftar */}
      <div className="overflow-hidden rounded-3xl border border-border/80 bg-card shadow-sm">
        {expenses.length === 0 && busy ? (
          <div className="space-y-3 p-5">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-16 rounded-2xl" />
            ))}
          </div>
        ) : expenses.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted-foreground">
            Belum ada pengeluaran tercatat.
          </p>
        ) : (
          <ul className="max-h-[560px] divide-y divide-border/70 overflow-y-auto scroll-slim">
            {expenses.map((exp) => (
              <motion.li
                key={exp.id}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-start justify-between gap-4 p-4 sm:p-5"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold">{exp.title}</p>
                  <p className="mt-0.5 text-sm font-extrabold tabular-nums text-amber-700 dark:text-amber-300">
                    -{formatRupiah(exp.amount)}
                  </p>
                  {exp.description && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      {exp.description}
                    </p>
                  )}
                  <p className="mt-1.5 flex items-center gap-3 text-[11px] text-muted-foreground">
                    <span>{formatDate(exp.spent_at)}</span>
                    <a
                      href={exp.receipt_image_url}
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold text-primary underline-offset-2 hover:underline"
                    >
                      Lihat Nota
                    </a>
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  className="shrink-0 text-destructive hover:bg-destructive/10"
                  onClick={() => handleDelete(exp.id)}
                  aria-label={`Hapus ${exp.title}`}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </motion.li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
