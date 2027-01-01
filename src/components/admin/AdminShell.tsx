"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Briefcase,
  Check,
  Command,
  Copy,
  Download,
  FolderKanban,
  Globe,
  GraduationCap,
  HelpCircle,
  ImagePlus,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  UserRound,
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
    workCount: number;
    jobsCount: number;
    teamCount: number;
    servicesCount: number;
    industriesCount: number;
    faqsCount: number;
  };
  signOutAction: () => Promise<void>;
  children: React.ReactNode;
}

export function AdminShell({ admin, badges, signOutAction, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");
  const [copiedBooking, setCopiedBooking] = useState(false);

  const canSeeLeads = admin.role === "OWNER" || admin.role === "ADMIN";

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
        setCmdQuery("");
      } else if (e.key === "Escape") {
        setCmdOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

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
      href: "/admin/work",
      label: "Our Work & Pics",
      icon: FolderKanban,
      show: true,
      badge: badges.workCount,
    },
    {
      href: "/admin/careers",
      label: "Careers & Jobs",
      icon: GraduationCap,
      show: true,
      badge: badges.jobsCount,
    },
    {
      href: "/admin/team",
      label: "About & Team",
      icon: UserRound,
      show: true,
      badge: badges.teamCount,
    },
    {
      href: "/admin/services",
      label: "Services CMS",
      icon: Briefcase,
      show: true,
      badge: badges.servicesCount,
    },
    {
      href: "/admin/industries",
      label: "Industries",
      icon: Globe,
      show: true,
      badge: badges.industriesCount,
    },
    {
      href: "/admin/faqs",
      label: "FAQs",
      icon: HelpCircle,
      show: true,
      badge: badges.faqsCount,
    },
    { href: "/admin/settings", label: "Site Settings", icon: Settings, show: canSeeLeads, badge: 0 },
  ].filter((item) => item.show);

  const quickActions = [
    {
      id: "new-work",
      label: "Add New Work with Cover Pic",
      hint: "/admin/work?new=1",
      icon: ImagePlus,
      run: () => router.push("/admin/work?new=1"),
    },
    {
      id: "new-job",
      label: "Post New Job Opening",
      hint: "/admin/careers?new=1",
      icon: GraduationCap,
      run: () => router.push("/admin/careers?new=1"),
    },
    {
      id: "new-team",
      label: "Add Team Member",
      hint: "/admin/team?new=1",
      icon: UserRound,
      run: () => router.push("/admin/team?new=1"),
    },
    {
      id: "new-service",
      label: "Add New Service",
      hint: "/admin/services?new=1",
      icon: Briefcase,
      run: () => router.push("/admin/services?new=1"),
    },
    {
      id: "new-industry",
      label: "Add Industry We Serve",
      hint: "/admin/industries?new=1",
      icon: Globe,
      run: () => router.push("/admin/industries?new=1"),
    },
    {
      id: "new-faq",
      label: "Add New FAQ",
      hint: "/admin/faqs?new=1",
      icon: HelpCircle,
      run: () => router.push("/admin/faqs?new=1"),
    },
    ...navItems.map((item) => ({
      id: `nav-${item.href}`,
      label: `Go to ${item.label}`,
      hint: item.href,
      icon: item.icon,
      run: () => router.push(item.href),
    })),
    ...(canSeeLeads
      ? [
          {
            id: "export-csv",
            label: "Export Leads CSV",
            hint: "Download spreadsheet",
            icon: Download,
            run: () => {
              window.location.href = "/api/admin/leads/export";
            },
          },
        ]
      : []),
    {
      id: "copy-booking",
      label: "Copy Public Booking Link (#book)",
      hint: "Clipboard",
      icon: Copy,
      run: () => {
        navigator.clipboard?.writeText(`${window.location.origin}/#book`);
        setCopiedBooking(true);
        window.setTimeout(() => setCopiedBooking(false), 2000);
      },
    },
    {
      id: "live-site",
      label: "Open Live Website",
      hint: "/",
      icon: ArrowUpRight,
      run: () => window.open("/", "_blank", "noopener,noreferrer"),
    },
  ].filter((a) =>
    cmdQuery.trim()
      ? `${a.label} ${a.hint}`.toLowerCase().includes(cmdQuery.trim().toLowerCase())
      : true
  );

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  const activeTitle =
    navItems.find((item) => isActive(item.href))?.label || "Softwave OS Workspace";

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex h-[72px] items-center justify-between border-b border-subtle px-5">
          <Link href="/admin" prefetch className="flex items-center gap-3">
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
                <span className="mx-1 h-1.5 w-1.5 rounded-full bg-[#18E0C0]" />
                <span className="font-mono text-[11px] text-[#18E0C0]">OS</span>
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
                  prefetch
                  onClick={() => setDrawerOpen(false)}
                  className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                    active
                      ? "border border-[#18E0C0]/35 bg-[#18E0C0]/12 text-white shadow-[0_0_24px_-12px_rgba(24,224,192,0.7)]"
                      : "border border-transparent text-muted hover:bg-white/[0.04] hover:text-[#F4F4F0]"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className={`h-4 w-4 ${active ? "text-[#18E0C0]" : "text-muted"}`} />
                    <span>{item.label}</span>
                  </span>
                  {item.badge > 0 && (
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                        active ? "bg-[#18E0C0] text-[#0A0A0C]" : "bg-white/10 text-[#F4F4F0]"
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
          <div className="flex items-center gap-2 font-mono text-[10px] font-semibold text-[#18E0C0]">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>{admin.role} • SIN1 EDGE</span>
          </div>
          <p className="mt-1.5 truncate font-display text-xs font-semibold text-white">
            {admin.name || "Softwave Admin"}
          </p>
          <p className="truncate font-mono text-[10px] text-muted">{admin.email}</p>
        </div>

        <div className="flex items-center justify-between gap-2 px-1">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-[#18E0C0]"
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
      {drawerOpen && (
        <div
          onClick={() => setDrawerOpen(false)}
          className="fixed inset-0 z-40 bg-black/75 backdrop-blur-xs lg:hidden"
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-50 h-screen w-68 shrink-0 border-r border-subtle bg-[#0e0e12] transition-transform duration-200 lg:sticky lg:translate-x-0 ${
          drawerOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {sidebarContent}
      </aside>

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
              <p className="font-mono text-[10px] tracking-[0.2em] text-[#18E0C0] uppercase">
                // Softwave Solutions
              </p>
              <h2 className="font-display text-base font-bold sm:text-lg">{activeTitle}</h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Command Palette Quick-Launcher Trigger */}
            <button
              type="button"
              onClick={() => {
                setCmdOpen(true);
                setCmdQuery("");
              }}
              className="surface-card hidden items-center gap-2 rounded-full px-3.5 py-2 text-xs text-muted transition-colors hover:border-[#18E0C0]/50 hover:text-white md:inline-flex"
            >
              <Search className="h-3.5 w-3.5 text-[#18E0C0]" />
              <span>Quick Actions…</span>
              <kbd className="inline-flex items-center gap-0.5 rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-white">
                <Command className="h-2.5 w-2.5" />K
              </kbd>
            </button>

            <Link
              href="/admin/work?new=1"
              prefetch
              className="btn-accent inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold sm:px-4"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Our Work</span>
            </Link>

            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="surface-card hidden items-center gap-1.5 rounded-full px-3.5 py-2 font-mono text-xs font-medium text-muted transition-colors hover:border-[#18E0C0]/50 hover:text-white sm:inline-flex"
            >
              <span>Live Site</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#18E0C0]" />
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>

      {/* Copied Booking Toast */}
      {copiedBooking && (
        <div className="fixed right-5 bottom-5 z-[130] flex items-center gap-2 rounded-2xl border border-[#18E0C0]/50 bg-[#121417] px-4 py-3 text-xs font-medium text-white shadow-2xl">
          <Check className="h-4 w-4 text-[#18E0C0]" />
          <span>Booking link copied to clipboard!</span>
        </div>
      )}

      {/* CMD+K COMMAND PALETTE */}
      {cmdOpen && (
        <div
          onClick={() => setCmdOpen(false)}
          className="fixed inset-0 z-[120] flex items-start justify-center bg-black/75 p-4 pt-24 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="surface-card w-full max-w-lg overflow-hidden rounded-2xl shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-subtle px-4 py-3">
              <Search className="h-4 w-4 text-[#18E0C0]" />
              <input
                autoFocus
                type="text"
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Jump to page or run action…"
                className="flex-1 bg-transparent text-sm text-white placeholder:text-neutral-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setCmdOpen(false)}
                className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-muted"
              >
                ESC
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto p-2">
              {quickActions.length === 0 ? (
                <p className="p-4 text-center text-xs text-muted">No matching actions.</p>
              ) : (
                quickActions.map((act) => {
                  const Icon = act.icon;
                  return (
                    <button
                      key={act.id}
                      type="button"
                      onClick={() => {
                        setCmdOpen(false);
                        act.run();
                      }}
                      className="flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs transition-colors hover:bg-[#18E0C0]/12"
                    >
                      <span className="flex items-center gap-3 font-medium text-white">
                        <Icon className="h-4 w-4 text-[#18E0C0]" />
                        {act.label}
                      </span>
                      <span className="font-mono text-[10px] text-muted">{act.hint}</span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
