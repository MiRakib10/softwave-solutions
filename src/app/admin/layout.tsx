import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth/rbac";
import { createServerSupabase } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/AdminShell";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await getCurrentAdmin();

  if (!admin) {
    return <>{children}</>;
  }

  const supabase = await createServerSupabase();
  const canSeeLeads = admin.role === "OWNER" || admin.role === "ADMIN";

  const [newLeadsRes, workRes, jobsRes, teamRes, servicesRes, industriesRes, faqsRes] =
    await Promise.all([
      canSeeLeads
        ? supabase.from("leads").select("*", { count: "exact", head: true }).eq("stage", "NEW")
        : Promise.resolve({ count: 0 }),
      supabase.from("case_studies").select("*", { count: "exact", head: true }),
      supabase
        .from("job_postings")
        .select("*", { count: "exact", head: true })
        .eq("status", "PUBLISHED"),
      supabase.from("team_members").select("*", { count: "exact", head: true }),
      supabase.from("services").select("*", { count: "exact", head: true }).eq("is_published", true),
      supabase
        .from("industries")
        .select("*", { count: "exact", head: true })
        .eq("is_published", true),
      supabase.from("faqs").select("*", { count: "exact", head: true }).eq("is_published", true),
    ]);

  async function signOutAction() {
    "use server";
    const sb = await createServerSupabase();
    await sb.auth.signOut();
    redirect("/admin/login");
  }

  return (
    <AdminShell
      admin={admin}
      badges={{
        newLeads: newLeadsRes.count || 0,
        workCount: workRes.count || 0,
        jobsCount: jobsRes.count || 0,
        teamCount: teamRes.count || 0,
        servicesCount: servicesRes.count || 0,
        industriesCount: industriesRes.count || 0,
        faqsCount: faqsRes.count || 0,
      }}
      signOutAction={signOutAction}
    >
      {children}
    </AdminShell>
  );
}
