"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { HeartHandshake, Menu, Search, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ThemeToggle } from "./theme-toggle";
import { siteConfig } from "@/config/site";

interface SiteHeaderProps {
  onRequestTrack: () => void;
  demoActive: boolean;
  onToggleDemo: () => void;
}

const NAV_ITEMS = [
  { href: "/", label: "Transparansi" },
  { href: "/donasi", label: "Donasi" },
  { href: "/admin", label: "Admin" },
] as const;

export function SiteHeader({
  onRequestTrack,
  demoActive,
  onToggleDemo,
}: SiteHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const demoEnabledByEnv = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-md no-print">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5" aria-label="Beranda NFACare">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm">
            <HeartHandshake className="h-5 w-5" />
          </span>
          <span className="leading-tight">
            <span className="block text-[15px] font-extrabold tracking-tight">
              NFACare
            </span>
            <span className="block text-[11px] font-medium text-muted-foreground">
              Kas Donasi Terbuka
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Navigasi utama">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
                isActive(item.href)
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {item.label}
            </Link>
          ))}
          <Button
            variant="ghost"
            size="sm"
            onClick={onRequestTrack}
            className="gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <Search className="h-4 w-4" />
            Lacak Donasi
          </Button>
        </nav>

        <div className="flex items-center gap-1.5">
          {demoEnabledByEnv && (
            <button
              type="button"
              onClick={onToggleDemo}
              className={`hidden items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide transition-colors sm:flex ${
                demoActive
                  ? "border-amber-400/60 bg-amber-400/15 text-amber-700 dark:text-amber-300"
                  : "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              }`}
              title="Beralih antara data demo dan data live Supabase"
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  demoActive ? "bg-amber-500" : "bg-emerald-500"
                } animate-pulse`}
              />
              {demoActive ? "Mode Demo" : "Live"}
            </button>
          )}
          <ThemeToggle />

          {/* Menu mobile */}
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden"
                aria-label="Buka menu"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <SheetTitle className="sr-only">Menu navigasi</SheetTitle>
              <SheetDescription className="sr-only">
                Navigasi halaman NFACare
              </SheetDescription>
              <div className="mt-2 flex flex-col gap-1.5">
                {NAV_ITEMS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className={`rounded-xl px-4 py-3 text-sm font-semibold ${
                      isActive(item.href)
                        ? "bg-primary/10 text-primary"
                        : "hover:bg-muted"
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    onRequestTrack();
                    setMenuOpen(false);
                  }}
                  className="flex items-center gap-2 rounded-xl px-4 py-3 text-left text-sm font-semibold hover:bg-muted"
                >
                  <Search className="h-4 w-4" /> Lacak Donasi
                </button>
                {demoEnabledByEnv && (
                  <button
                    type="button"
                    onClick={() => {
                      onToggleDemo();
                      setMenuOpen(false);
                    }}
                    className={`mt-1 rounded-xl border px-4 py-3 text-left text-xs font-bold uppercase tracking-wide ${
                      demoActive
                        ? "border-amber-400/60 bg-amber-400/15 text-amber-700 dark:text-amber-300"
                        : "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                    }`}
                  >
                    {demoActive
                      ? "Mode Demo aktif — lihat Live"
                      : "Mode Live — lihat Demo"}
                  </button>
                )}
              </div>
              <div className="mt-6 rounded-xl bg-muted/60 p-4 text-xs text-muted-foreground">
                <p className="flex items-center gap-1.5 font-semibold text-foreground">
                  <ShieldCheck className="h-4 w-4 text-primary" /> Terbuka &amp;
                  dapat diaudit
                </p>
                <p className="mt-1.5 leading-relaxed">{siteConfig.description}</p>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
