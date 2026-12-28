"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Lock } from "lucide-react";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || "Invalid email or password.");
        return;
      }

      // Hard navigation guarantees fresh Supabase SSR cookies are sent immediately on Vercel
      window.location.assign("/admin");
    } catch {
      setError("Network error while signing in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="hero-grid-bg flex min-h-screen items-center justify-center bg-[#0A0A0C] px-4 text-[#F4F4F0]">
      <div className="surface-card w-full max-w-md rounded-3xl p-8 shadow-2xl sm:p-10">
        <div className="flex flex-col items-start">
          <div className="relative h-12 w-12 overflow-hidden rounded-xl border border-white/15 bg-[#040e26]">
            <Image
              src="/images/logo-name.png"
              alt="Softwave Solutions logo"
              fill
              sizes="48px"
              className="object-contain p-0.5"
              priority
            />
          </div>
          <p className="mt-5 font-mono text-[11px] tracking-[0.22em] text-[#C8FF3E] uppercase">
            // Softwave OS
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-white">
            Admin Sign In
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            Manual email &amp; password authentication backed by Supabase.
          </p>
        </div>

        {error && (
          <div className="mt-6 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs leading-relaxed text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="mt-7 space-y-4">
          <div>
            <label className="block font-mono text-[11px] tracking-wider text-muted uppercase">
              Admin Email
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@softwavesolution.com"
              className="mt-1.5 w-full rounded-xl border border-subtle bg-black/30 px-4 py-3 text-sm text-white placeholder:text-neutral-600 focus:border-[#C8FF3E] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-[11px] tracking-wider text-muted uppercase">
              Password
            </label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="mt-1.5 w-full rounded-xl border border-subtle bg-black/30 px-4 py-3 text-sm text-white placeholder:text-neutral-600 focus:border-[#C8FF3E] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-accent mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm font-semibold disabled:opacity-50"
          >
            <Lock className="h-4 w-4" />
            {loading ? "Signing In..." : "Enter Admin Workspace"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="mt-7 border-t border-subtle pt-5 text-xs text-muted">
          <Link href="/" className="transition hover:text-[#C8FF3E]">
            ← Back to Live Site
          </Link>
        </div>
      </div>
    </div>
  );
}
