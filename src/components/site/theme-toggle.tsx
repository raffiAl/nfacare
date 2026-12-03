"use client";

import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label="Ganti tema terang/gelap"
      title="Ganti tema terang/gelap"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      {/* Ikon dikendalikan CSS agar bebas masalah hidrasi */}
      <Sun className="hidden h-[1.15rem] w-[1.15rem] dark:block" />
      <Moon className="h-[1.15rem] w-[1.15rem] dark:hidden" />
    </Button>
  );
}
