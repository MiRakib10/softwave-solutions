import { requireAdminPage } from "@/lib/auth/rbac";
import { createServerSupabase } from "@/lib/supabase/server";
import {
  IndustriesCmsWorkspace,
  type AdminIndustryItem,
} from "@/components/admin/IndustriesCmsWorkspace";

export const dynamic = "force-dynamic";

export default async function AdminIndustriesPage() {
  await requireAdminPage(["OWNER", "ADMIN", "EDITOR"]);
  const supabase = await createServerSupabase();

  const { data } = await supabase
    .from("industries")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  const initialItems: AdminIndustryItem[] = (data || []).map((row) => ({
    id: row.id,
    name: row.name,
    subtitle: row.subtitle,
    categoryLabel: row.category_label,
    description: row.description,
    features: row.features || [],
    iconKey: row.icon_key || "layers",
    accentColor: row.accent_color || "teal",
    sortOrder: Number(row.sort_order ?? 0),
    isPublished: Boolean(row.is_published),
  }));

  return <IndustriesCmsWorkspace initialItems={initialItems} />;
}
