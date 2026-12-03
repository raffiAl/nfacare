import type { Metadata } from "next";
import { DonasiClient } from "@/components/donate/donasi-client";

export const metadata: Metadata = {
  title: "Kirim Donasi",
  description:
    "Kirim donasi ke kas terbuka NFACare. Sistem menambahkan kode unik 3 digit agar mutasi mudah diverifikasi admin.",
};

export default function DonasiPage() {
  return <DonasiClient />;
}
