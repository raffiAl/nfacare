"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Loader2, LogIn, ShieldCheck, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signInAdmin } from "@/lib/data";

interface AdminLoginProps {
  onLoggedIn: (email: string) => void;
  isDemo: boolean;
}

export function AdminLogin({ onLoggedIn, isDemo }: AdminLoginProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const session = await signInAdmin(email.trim(), password);
      onLoggedIn(session.email);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="mb-6 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25">
            <ShieldCheck className="h-7 w-7" />
          </span>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight">
            Login Admin
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Verifikasi donasi, catat pengeluaran, terbitkan laporan.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-border/80 bg-card p-6 shadow-sm sm:p-7"
        >
          {isDemo && (
            <p className="mb-4 flex items-start gap-2 rounded-xl border border-amber-400/40 bg-amber-400/10 p-3 text-xs leading-relaxed text-amber-700 dark:text-amber-300">
              <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              Mode demo aktif — isi email apa pun &amp; password minimal 4
              karakter untuk masuk.
            </p>
          )}

          {error && (
            <p
              role="alert"
              className="mb-4 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
            >
              {error}
            </p>
          )}

          <div className="space-y-2">
            <Label htmlFor="admin-email" className="text-sm font-bold">
              Email Admin
            </Label>
            <Input
              id="admin-email"
              type="email"
              required
              autoComplete="username"
              placeholder="admin@nfacare.org"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="mt-4 space-y-2">
            <Label htmlFor="admin-password" className="text-sm font-bold">
              Password
            </Label>
            <Input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <Button
            type="submit"
            size="lg"
            className="mt-6 w-full gap-2"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Memeriksa…
              </>
            ) : (
              <>
                <LogIn className="h-4 w-4" /> Masuk ke Dashboard
              </>
            )}
          </Button>

          <p className="mt-4 text-center text-[11px] leading-relaxed text-muted-foreground">
            Akun admin didaftarkan di Supabase (Authentication → Users) dan
            dicocokkan dengan fungsi <code>is_admin()</code>.
          </p>
        </form>
      </motion.div>
    </div>
  );
}
