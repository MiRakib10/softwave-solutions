import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import {
  ArrowLeft,
  Briefcase,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Settings,
  Users,
} from "lucide-react";
import { getCurrentAdmin } from "@/lib/auth/rbac";
import { createServerSupabase } from "@/lib/supabase/server";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await getCurrentAdmin();

  if (!admin) {
    return <>{children}</>;
  }

  const canSeeLeads = admin.role === "OWNER" || admin.role === "ADMIN";
  const nav = [
    { href: "/admin", label: "Overview", icon: LayoutDashboard, show: true },
    { href: "/admin/leads", label: "Leads & Appointments", icon: Users, show: canSeeLeads },
    { href: "/admin/chat", label: "Live Chat", icon: MessageSquare, show: canSeeLeads },
    { href: "/admin/work", label: "Previous Work", icon: FolderKanban, show: true },
    { href: "/admin/services", label: "Services CMS", icon: Briefcase, show: true },
    { href: "/admin/settings", label: "Company Settings", icon: Settings, show: canSeeLeads },
  ].filter((i) => i.show);

  return (
    <div className="flex min-h-screen bg-[#0A0A0C] text-[#F4F4F0]">
      <aside className="surface-card hidden w-64 shrink-0 flex-col justify-between border-r border-subtle md:flex">
        <div>
          <div className="flex h-[72px] items-center gap-3 border-b border-subtle px-5">
            <div className="relative h-9 w-9 overflow-hidden rounded-lg border border-white/15 bg-[#040e26]">
              <Image
                src="/images/logo-name.png"
                alt="Softwave Solutions"
                fill
                sizes="36px"
                className="object-contain p-0.5"
              />
            </div>
            <div className="flex items-center font-display text-base font-bold tracking-tight">
              <span>SOFTWAVE</span>
              <span className="mx-1 h-1.5 w-1.5 rounded-full bg-[#C8FF3E]" />
              <span className="font-mono text-xs text-[#C8FF3E]">OS</span>
            </div>
          </div>

          <nav className="space-y-1 p-3">
            {nav.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-white/5 hover:text-[#F4F4F0]"
                >
                  <Icon className="h-4 w-4 text-[#C8FF3E]" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 border-t border-subtle p-4">
          <div className="rounded-xl border border-[#C8FF3E]/25 bg-[#C8FF3E]/10 px-3 py-2 font-mono text-[11px] text-[#C8FF3E]">
            {admin.role} • Supabase Live
          </div>
          <p className="truncate font-mono text-[11px] text-muted">{admin.email}</p>
          <div className="flex items-center justify-between pt-1">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-[#C8FF3E]"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Live Site
            </Link>
            <form
              action={async () => {
                "use server";
                const sb = await createServerSupabase();
                await sb.auth.signOut();
                redirect("/admin/login");
              }}
            >
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 text-xs text-red-400 hover:text-red-300"
              >
                <LogOut className="h-3.5 w-3.5" /> Sign out
              </button>
            </form>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="glass-nav sticky top-0 z-30 flex h-[72px] items-center justify-between px-6">
          <p className="font-display text-lg font-bold">Softwave OS Workspace</p>
          <Link
            href="/"
            className="surface-card rounded-full px-4 py-1.5 font-mono text-xs font-semibold text-[#C8FF3E]"
          >
            View Live Site ↗
          </Link>
        </header>
        <main className="mx-auto w-full max-w-7xl flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
