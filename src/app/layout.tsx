import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { ThemeProvider } from "next-themes";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { SiteShell } from "@/components/site/site-shell";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: {
    default: "NFACare — Kas Donasi Terbuka",
    template: "%s | NFACare",
  },
  description:
    "Sistem kas donasi terbuka NFACare: semua pemasukan terverifikasi dan penyaluran dana dengan bukti nota dapat dipantau publik secara real-time.",
  keywords: [
    "donasi",
    "kas terbuka",
    "NFACare",
    "transparansi donasi",
    "open donation",
  ],
  icons: {
    icon: "/favicon.svg",
  },
  openGraph: {
    title: "NFACare — Kas Donasi Terbuka",
    description:
      "Semua pemasukan terverifikasi dan penyaluran dana dengan bukti nota dapat dipantau publik.",
    siteName: "NFACare",
    type: "website",
    locale: "id_ID",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body
        className={`${jakarta.variable} font-sans antialiased bg-background text-foreground`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <SiteShell>{children}</SiteShell>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
