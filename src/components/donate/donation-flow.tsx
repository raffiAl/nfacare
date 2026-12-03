"use client";

import { useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  BadgeCheck,
  BadgeX,
  CheckCircle2,
  Copy,
  FileSearch,
  HeartHandshake,
  ImagePlus,
  Landmark,
  Loader2,
  QrCode,
  Send,
  ShieldQuestion,
  Trash2,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { siteConfig } from "@/config/site";
import { formatRupiah } from "@/lib/format";
import { generateUniqueCode, submitDonation, uploadProof } from "@/lib/data";

const QUICK_AMOUNTS = [10_000, 25_000, 50_000, 100_000, 250_000, 500_000];

interface DonationFlowProps {
  onTrack: (prefill?: { amount: number; code: number }) => void;
}

interface Receipt {
  donorName: string;
  amount: number;
  uniqueCode: number;
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="gap-1.5"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          toast({ description: `${label} disalin ke clipboard.` });
          setTimeout(() => setCopied(false), 1800);
        } catch {
          toast({
            variant: "destructive",
            description: "Gagal menyalin — salin manual ya.",
          });
        }
      }}
    >
      {copied ? (
        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
      ) : (
        <Copy className="h-4 w-4" />
      )}
      {copied ? "Tersalin" : "Salin"}
    </Button>
  );
}

export function DonationFlow({ onTrack }: DonationFlowProps) {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [donorName, setDonorName] = useState("");
  const [amountRaw, setAmountRaw] = useState("");
  const [message, setMessage] = useState("");
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofPreview, setProofPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState<Receipt | null>(null);

  const amount = useMemo(
    () => Number(amountRaw.replace(/\D/g, "")) || 0,
    [amountRaw],
  );

  const handleAmountChange = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 12);
    setAmountRaw(digits ? new Intl.NumberFormat("id-ID").format(Number(digits)) : "");
  };

  const amountError =
    amount > 0 && amount < siteConfig.minDonation
      ? `Nominal minimal ${formatRupiah(siteConfig.minDonation)}.`
      : "";

  function handleFile(f: File | null) {
    setProofFile(f);
    if (f) {
      setProofPreview(URL.createObjectURL(f));
    } else {
      setProofPreview(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (amount < siteConfig.minDonation) {
      setError(
        `Masukkan nominal donasi minimal ${formatRupiah(siteConfig.minDonation)}.`,
      );
      return;
    }

    setLoading(true);
    try {
      // 1. Minta kode unik (1-999) dari RPC Supabase
      const uniqueCode = await generateUniqueCode(amount);

      // 2. Upload bukti transfer (opsional)
      let proofUrl: string | null = null;
      if (proofFile) {
        proofUrl = await uploadProof(proofFile);
      }

      // 3. Simpan donasi berstatus PENDING
      const finalName = donorName.trim() || "Hamba Allah";
      await submitDonation({
        donorName: finalName,
        amount,
        uniqueCode,
        message: message.trim() || null,
        proofUrl,
      });

      setReceipt({ donorName: finalName, amount, uniqueCode });
      toast({
        description: "Donasi tercatat! Lanjutkan transfer sesuai total di bawah.",
      });
    } catch (err) {
      setError((err as Error).message || "Terjadi kesalahan saat memproses donasi.");
    } finally {
      setLoading(false);
    }
  }

  // -----------------------------------------------------------------
  // Langkah 2: instruksi transfer
  // -----------------------------------------------------------------
  if (receipt) {
    const total = receipt.amount + receipt.uniqueCode;
    const waAdmin = siteConfig.whatsapp
      ? `https://wa.me/${siteConfig.whatsapp}?text=${encodeURIComponent(
          `Assalamualaikum Admin NFACare, saya ${receipt.donorName} sudah transfer ${formatRupiah(total)} (kode unik +${receipt.uniqueCode}). Mohon verifikasinya 🙏`,
        )}`
      : null;
    const shareUrl = `https://wa.me/?text=${encodeURIComponent(
      `Aku baru saja berdonasi lewat NFACare — kas donasi terbuka yang bisa dipantau publik. Yuk ikut berdonasi: ${
        typeof window !== "undefined" ? window.location.origin : ""
      }`,
    )}`;

    return (
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="space-y-5"
        >
          <div className="rounded-3xl border-2 border-primary/30 bg-primary/5 p-6 text-center sm:p-8">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary/15 text-primary">
              <BadgeCheck className="h-8 w-8" />
            </span>
            <h1 className="mt-4 text-2xl font-extrabold tracking-tight">
              Hampir selesai!
            </h1>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              Donasi kamu sudah tercatat sebagai{" "}
              <b className="text-foreground">PENDING</b>. Transfer{" "}
              <b className="text-foreground">tepat sampai 3 digit terakhir</b>{" "}
              (kode unik) agar admin bisa mencocokkan mutasi dengan cepat.
            </p>

            {/* Total besar + salin */}
            <div className="mt-6 rounded-2xl border border-border bg-card p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Total yang harus ditransfer
              </p>
              <p className="mt-1.5 text-4xl font-extrabold tracking-tight text-primary tabular-nums sm:text-5xl">
                {formatRupiah(total)}
              </p>
              <div className="mt-3 flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <span>{formatRupiah(receipt.amount)} pokok</span>
                <span className="font-mono font-bold text-foreground">
                  +{receipt.uniqueCode}
                </span>
                <span>kode unik</span>
              </div>
              <div className="mt-4 flex justify-center">
                <CopyButton
                  text={String(total)}
                  label="Total transfer"
                />
              </div>
            </div>
          </div>

          {/* Rekening + QRIS */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl border border-border/80 bg-card p-5 shadow-sm">
              <p className="flex items-center gap-2 text-sm font-extrabold">
                <Landmark className="h-4 w-4 text-primary" />
                Transfer ke rekening
              </p>
              <p className="mt-3 text-xs text-muted-foreground">
                {siteConfig.bank.bankName}
              </p>
              <p className="mt-0.5 font-mono text-lg font-bold tracking-wide">
                {siteConfig.bank.accountNumber}
              </p>
              <p className="text-xs text-muted-foreground">
                a.n. {siteConfig.bank.accountHolder}
              </p>
              <div className="mt-3">
                <CopyButton
                  text={siteConfig.bank.accountNumber.replace(/\D/g, "")}
                  label="Nomor rekening"
                />
              </div>
            </div>

            <div className="rounded-3xl border border-border/80 bg-card p-5 shadow-sm">
              <p className="flex items-center gap-2 text-sm font-extrabold">
                <QrCode className="h-4 w-4 text-primary" />
                QRIS (semua e-wallet)
              </p>
              <div className="mt-3 flex items-center gap-4">
                <img
                  src={siteConfig.qrisImage}
                  alt="QRIS donasi NFACare"
                  className="h-28 w-28 rounded-xl border border-border object-cover"
                />
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {siteConfig.qrisNote}
                </p>
              </div>
            </div>
          </div>

          {/* Langkah-langkah */}
          <div className="rounded-3xl border border-border/80 bg-card p-5 shadow-sm sm:p-6">
            <p className="text-sm font-extrabold">Setelah transfer, lakukan ini:</p>
            <ol className="mt-3 space-y-2.5 text-sm text-muted-foreground">
              <li className="flex gap-2.5">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-extrabold text-primary">1</span>
                Simpan bukti transfer kamu.
              </li>
              <li className="flex gap-2.5">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-extrabold text-primary">2</span>
                Pantau status lewat halaman{" "}
                <button
                  type="button"
                  className="font-semibold text-primary underline-offset-2 hover:underline"
                  onClick={() => onTrack({ amount: receipt.amount, code: receipt.uniqueCode })}
                >
                  Lacak Donasi
                </button>{" "}
                — cukup masukkan nominal + kode unik{" "}
                <b className="font-mono text-foreground">+{receipt.uniqueCode}</b>.
              </li>
              <li className="flex gap-2.5">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-extrabold text-primary">3</span>
                Verifikasi biasanya selesai dalam 1×24 jam. Jika lewat, kabari admin.
              </li>
            </ol>
          </div>

          {/* Aksi */}
          <div className="flex flex-wrap gap-3">
            <Button
              className="flex-1 gap-2"
              onClick={() => onTrack({ amount: receipt.amount, code: receipt.uniqueCode })}
            >
              <FileSearch className="h-4 w-4" />
              Lacak Status Donasi
            </Button>
            {waAdmin && (
              <Button variant="outline" className="gap-2" asChild>
                <a href={waAdmin} target="_blank" rel="noreferrer">
                  <Send className="h-4 w-4" />
                  Kabari Admin (WA)
                </a>
              </Button>
            )}
            <Button variant="outline" className="gap-2" asChild>
              <a href={shareUrl} target="_blank" rel="noreferrer">
                <Users className="h-4 w-4" />
                Ajak Ikut Donasi
              </a>
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                setReceipt(null);
                setAmountRaw("");
                setMessage("");
                handleFile(null);
              }}
            >
              Donasi Lagi
            </Button>
          </div>

          <p className="text-center text-[11px] text-muted-foreground">
            Data donasi kamu aman — kode unik hanya digunakan admin untuk
            pencocokan mutasi dan tidak ditampilkan publik.
          </p>
        </motion.div>
      </div>
    );
  }

  // -----------------------------------------------------------------
  // Langkah 1: form donasi
  // -----------------------------------------------------------------
  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="mb-6 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25">
            <HeartHandshake className="h-7 w-7" />
          </span>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl">
            Kirim Donasi
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            Sistem otomatis menambahkan <b>kode unik 3 digit</b> ke nominalmu
            supaya mutasi rekening mudah dicocokkan admin.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-border/80 bg-card p-6 shadow-sm sm:p-8"
        >
          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 p-3.5 text-sm text-destructive"
            >
              <BadgeX className="mt-0.5 h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          {/* Nominal */}
          <div className="space-y-2.5">
            <Label htmlFor="nominal" className="text-sm font-bold">
              Nominal Donasi <span className="text-destructive">*</span>
            </Label>
            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-muted-foreground">
                Rp
              </span>
              <Input
                id="nominal"
                inputMode="numeric"
                autoComplete="off"
                placeholder="50.000"
                value={amountRaw}
                onChange={(e) => handleAmountChange(e.target.value)}
                className="h-12 pl-11 text-lg font-bold tabular-nums"
                required
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {QUICK_AMOUNTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => handleAmountChange(String(q))}
                  className={`rounded-xl border px-3.5 py-2 text-xs font-bold tabular-nums transition-colors ${
                    amount === q
                      ? "border-primary bg-primary/10 text-primary"
                      : "bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground"
                  }`}
                >
                  {formatRupiah(q)}
                </button>
              ))}
            </div>
            {amountError && (
              <p className="text-xs font-medium text-destructive">{amountError}</p>
            )}
            {amount >= siteConfig.minDonation && (
              <p className="flex items-start gap-1.5 rounded-xl bg-muted/70 px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground">
                <ShieldQuestion className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                Total transfer nanti = nominal + kode unik, contoh:{" "}
                <b className="text-foreground">
                  {formatRupiah(amount + 123)}
                </b>{" "}
                (jika kamu dapat kode <b className="font-mono text-foreground">123</b>).
              </p>
            )}
          </div>

          {/* Nama */}
          <div className="mt-5 space-y-2">
            <Label htmlFor="nama" className="text-sm font-bold">
              Nama Donatur <span className="font-normal text-muted-foreground">(opsional)</span>
            </Label>
            <Input
              id="nama"
              placeholder="Kosongkan untuk tampil sebagai Hamba Allah"
              value={donorName}
              onChange={(e) => setDonorName(e.target.value)}
              maxLength={60}
            />
          </div>

          {/* Pesan */}
          <div className="mt-5 space-y-2">
            <Label htmlFor="pesan" className="text-sm font-bold">
              Pesan / Doa <span className="font-normal text-muted-foreground">(opsional)</span>
            </Label>
            <Textarea
              id="pesan"
              rows={3}
              placeholder="Tulis doa atau dukungan untuk penerima manfaat…"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={240}
            />
          </div>

          {/* Bukti transfer */}
          <div className="mt-5 space-y-2">
            <Label className="text-sm font-bold">
              Bukti Transfer <span className="font-normal text-muted-foreground">(opsional, bisa juga dikirim via WA admin)</span>
            </Label>
            {proofPreview ? (
              <div className="flex items-center gap-3 rounded-xl border border-border bg-muted/50 p-3">
                <img
                  src={proofPreview}
                  alt="Pratinjau bukti transfer"
                  className="h-16 w-16 rounded-lg border border-border object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold">{proofFile?.name}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {(proofFile ? proofFile.size / 1024 : 0).toFixed(0)} KB
                  </p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => handleFile(null)}
                  aria-label="Hapus bukti transfer"
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border px-4 py-6 text-sm text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
              >
                <ImagePlus className="h-5 w-5" />
                Unggah screenshot bukti transfer
              </button>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0] || null)}
            />
          </div>

          <Button
            type="submit"
            size="lg"
            disabled={loading || Boolean(amountError)}
            className="mt-7 w-full gap-2 text-[15px]"
          >
            {loading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Memproses…
              </>
            ) : (
              <>
                <HeartHandshake className="h-5 w-5" />
                Lanjutkan Donasi
              </>
            )}
          </Button>
        </form>
      </motion.div>
    </div>
  );
}
