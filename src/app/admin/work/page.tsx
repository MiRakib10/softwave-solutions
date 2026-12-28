import { Suspense } from "react";
import { requireAdminPage } from "@/lib/auth/rbac";
import { createServerSupabase } from "@/lib/supabase/server";
import { WorkCmsWorkspace, type AdminWorkItem } from "@/components/admin/WorkCmsWorkspace";

export const dynamic = "force-dynamic";

export default async function AdminWorkPage() {
  await requireAdminPage(["OWNER", "ADMIN", "EDITOR"]);
  const supabase = await createServerSupabase();
  const { data: docs } = await supabase
    .from("case_studies")
    .select("*")
    .order("updated_at", { ascending: false });

  return (
    <Suspense fallback={<div className="p-8 font-mono text-xs text-muted">Loading Portfolio CMS…</div>}>
      <WorkCmsWorkspace initialItems={(docs || []) as AdminWorkItem[]} />
    </Suspense>
  );
}
