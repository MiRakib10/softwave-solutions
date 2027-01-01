import { requireAdminPage } from "@/lib/auth/rbac";
import { createServerSupabase } from "@/lib/supabase/server";
import { FaqsCmsWorkspace, type AdminFaqItem } from "@/components/admin/FaqsCmsWorkspace";

export const dynamic = "force-dynamic";

export default async function AdminFaqsPage() {
  await requireAdminPage(["OWNER", "ADMIN", "EDITOR"]);
  const supabase = await createServerSupabase();

  const { data } = await supabase
    .from("faqs")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  const initialItems: AdminFaqItem[] = (data || []).map((row) => ({
    id: row.id,
    question: row.question,
    answer: row.answer,
    sortOrder: Number(row.sort_order ?? 0),
    isPublished: Boolean(row.is_published),
  }));

  return <FaqsCmsWorkspace initialItems={initialItems} />;
}
