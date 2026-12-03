import type { Metadata } from "next";
import { TrackForm } from "@/components/track/track-form";

export const metadata: Metadata = {
  title: "Lacak Donasi",
  description:
    "Cek status donasi kamu di NFACare: masukkan nominal pokok dan kode unik untuk melihat status verifikasi.",
};

export default function LacakPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-sm sm:p-7">
        <h1 className="text-2xl font-extrabold tracking-tight">
          Lacak Donasi
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Masukkan <b>nominal pokok</b> dan <b>kode unik</b> yang kamu terima
          saat mengisi form donasi. Pencocokan berlaku untuk donasi 7 hari
          terakhir.
        </p>
        <div className="mt-5">
          <TrackForm />
        </div>
      </div>
    </div>
  );
}
