"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Briefcase,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Plus,
  Settings,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";

interface AdminShellProps {
  admin: {
    email: string;
    name: string;
    role: string;
  };
  badges: {
    newLeads: number;
    openChats: number;
    workCount: number;
  };
  signOutAction: () => Promise<void>;
  children: React.ReactNode;
}

export function AdminShell({ admin, badges, signOutAction, children }: AdminShellProps) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const canSeeLeads = admin.role === "OWNER" || admin.role === "ADMIN";

  const navItems = [
    { href: "/admin", label: "Overview", icon: LayoutDashboard, show: true, badge: 0 },
    {
      href: "/admin/leads",
      label: "Leads & Bookings",
      icon: Users,
      show: canSeeLeads,
      badge: badges.newLeads,
    },
    {
      href: "/admin/chat",
      label: "Live Chat Inbox",
      icon: MessageSquare,
      show: canSeeLeads,
      badge: badges.openChats,
    },
    {
      href: "/admin/work",
      label: "Our Work & Pics",
      icon: FolderKanban,
      show: true,
      badge: badges.workCount,
    },
    { href: "/admin/services", label: "Services CMS", icon: Briefcase, show: true, badge: 0 },
    { href: "/admin/settings", label: "Site Settings", icon: Settings, show: canSeeLeads, badge: 0 },
  ].filter((item) => item.show);

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  const activeTitle =
    navItems.find((item) => isActive(item.href))?.label || "Softwave OS Workspace";

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex h-[72px] items-center justify-between border-b border-subtle px-5">
          <Link href="/admin" className="flex items-center gap-3">
            <div className="relative h-9 w-9 overflow-hidden rounded-xl border border-white/15 bg-[#040e26] shadow-inner">
              <Image
                src="/images/logo-name.png"
                alt="Softwave Solutions"
                fill
                sizes="36px"
                className="object-contain p-0.5"
              />
            </div>
            <div>
              <div className="flex items-center font-display text-sm font-bold tracking-tight">
                <span>SOFTWAVE</span>
                <span className="mx-1 h-1.5 w-1.5 rounded-full bg-[#C8FF3E]" />
                <span className="font-mono text-[11px] text-[#C8FF3E]">OS</span>
              </div>
              <p className="font-mono text-[10px] text-muted">Studio Admin</p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close navigation"
            className="rounded-lg p-1.5 text-muted hover:bg-white/5 hover:text-white lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-3 pt-4">
          <p className="mb-2 px-3 font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
            Workspace
          </p>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setDrawerOpen(false)}
                  className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                    active
                      ? "border border-[#C8FF3E]/35 bg-[#C8FF3E]/12 text-white shadow-[0_0_24px_-12px_rgba(200,255,62,0.7)]"
                      : "border border-transparent text-muted hover:bg-white/[0.04] hover:text-[#F4F4F0]"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className={`h-4 w-4 ${active ? "text-[#C8FF3E]" : "text-muted"}`} />
                    <span>{item.label}</span>
                  </span>
                  {item.badge > 0 && (
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                        active
                          ? "bg-[#C8FF3E] text-[#0A0A0C]"
                          : "bg-white/10 text-[#F4F4F0]"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="space-y-3 border-t border-subtle p-4">
        <div className="rounded-2xl border border-white/10 bg-black/30 p-3.5">
          <div className="flex items-center gap-2 font-mono text-[10px] font-semibold text-[#C8FF3E]">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>{admin.role} • SUPABASE LIVE</span>
          </div>
          <p className="mt-1.5 truncate font-display text-xs font-semibold text-white">
            {admin.name || "Softwave Admin"}
          </p>
          <p className="truncate font-mono text-[10px] text-muted">{admin.email}</p>
        </div>

        <div className="flex items-center justify-between gap-2 px-1">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-[#C8FF3E]"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Live Site
          </Link>
          <form action={signOutAction}>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-400 transition-colors hover:bg-rose-500/10 hover:text-rose-300"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          </form>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#08080a] text-[#F4F4F0]">
      {/* Mobile Backdrop */}
      {drawerOpen && (
        <div
          onClick={() => setDrawerOpen(false)}
          className="fixed inset-0 z-40 bg-black/75 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Left Sidebar (Desktop sticky + Mobile slide-in) */}
      <aside
        className={`fixed top-0 left-0 z-50 h-screen w-68 shrink-0 border-r border-subtle bg-[#0e0e12] transition-transform duration-200 lg:sticky lg:translate-x-0 ${
          drawerOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="glass-nav sticky top-0 z-30 flex h-[72px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation"
              className="surface-card flex h-9 w-9 items-center justify-center rounded-xl lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <p className="font-mono text-[10px] tracking-[0.2em] text-[#C8FF3E] uppercase">
                // Softwave Solutions
              </p>
              <h2 className="font-display text-base font-bold sm:text-lg">{activeTitle}</h2>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/admin/work?new=1"
              className="btn-accent inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold sm:px-4"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Our Work</span>
            </Link>
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="surface-card hidden items-center gap-1.5 rounded-full px-3.5 py-2 font-mono text-xs font-medium text-muted transition-colors hover:border-[#C8FF3E]/50 hover:text-white sm:inline-flex"
            >
              <span>Live Site</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#C8FF3E]" />
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
