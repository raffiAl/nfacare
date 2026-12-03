import { HeartHandshake, Landmark, ShieldCheck } from "lucide-react";
import { siteConfig } from "@/config/site";
import { formatRupiah } from "@/lib/format";

export function SiteFooter({
  onNavigateHome,
  onNavigateDonate,
  onAnchor,
}: {
  onNavigateHome?: () => void;
  onNavigateDonate?: () => void;
  onAnchor?: (id: string) => void;
}) {
  return (
    <footer className="mt-auto border-t border-border/70 bg-card/50 no-print">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
              <HeartHandshake className="h-5 w-5" />
            </span>
            <span className="text-[15px] font-extrabold">
              {siteConfig.name}
            </span>
          </div>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted-foreground">
            {siteConfig.description}
          </p>
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-[11px] font-semibold text-primary">
            <ShieldCheck className="h-3.5 w-3.5" />
            Semua bukti nota dapat diakses publik
          </p>
        </div>

        <div>
          <p className="text-sm font-bold">Navigasi</p>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>
              <button
                type="button"
                onClick={onNavigateHome}
                className="transition-colors hover:text-foreground"
              >
                Laporan Transparansi
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={onNavigateDonate}
                className="transition-colors hover:text-foreground"
              >
                Kirim Donasi
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onAnchor?.("riwayat-pengeluaran")}
                className="transition-colors hover:text-foreground"
              >
                Riwayat Pengeluaran
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onAnchor?.("berita")}
                className="transition-colors hover:text-foreground"
              >
                Berita &amp; Laporan
              </button>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-sm font-bold">Rekening Donasi</p>
          <div className="mt-3 rounded-2xl border border-border bg-background/60 p-4">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <Landmark className="h-4 w-4 text-primary" />
              {siteConfig.bank.bankName}
            </p>
            <p className="mt-1.5 font-mono text-lg font-bold tracking-wide">
              {siteConfig.bank.accountNumber}
            </p>
            <p className="text-xs text-muted-foreground">
              a.n. {siteConfig.bank.accountHolder}
            </p>
            <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
              Transfer tepat sampai 3 digit terakhir (kode unik) agar verifikasi
              cepat. Nominal donasi minimal {formatRupiah(siteConfig.minDonation)}.
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-border/70 py-5">
        <p className="mx-auto max-w-6xl px-4 text-center text-xs text-muted-foreground sm:px-6">
          © {new Date().getFullYear()} {siteConfig.name} — {siteConfig.tagline}.
          Dibangun dengan Next.js &amp; Supabase.
        </p>
      </div>
    </footer>
  );
}
