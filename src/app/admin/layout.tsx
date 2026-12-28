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

  const [newLeadsRes, openChatsRes, workRes] = await Promise.all([
    canSeeLeads
      ? supabase.from("leads").select("*", { count: "exact", head: true }).eq("stage", "NEW")
      : Promise.resolve({ count: 0 }),
    canSeeLeads
      ? supabase
          .from("chat_conversations")
          .select("*", { count: "exact", head: true })
          .eq("status", "OPEN")
      : Promise.resolve({ count: 0 }),
    supabase.from("case_studies").select("*", { count: "exact", head: true }),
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
        openChats: openChatsRes.count || 0,
        workCount: workRes.count || 0,
      }}
      signOutAction={signOutAction}
    >
      {children}
    </AdminShell>
  );
}
