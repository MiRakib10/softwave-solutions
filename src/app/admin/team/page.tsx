import { requireAdminPage } from "@/lib/auth/rbac";
import { createServerSupabase } from "@/lib/supabase/server";
import { TeamCmsWorkspace, type AdminTeamMember } from "@/components/admin/TeamCmsWorkspace";

export const dynamic = "force-dynamic";

export default async function AdminTeamPage() {
  await requireAdminPage(["OWNER", "ADMIN", "EDITOR"]);
  const supabase = await createServerSupabase();

  const { data } = await supabase
    .from("team_members")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  const initialMembers: AdminTeamMember[] = (data || []).map((row) => ({
    id: row.id,
    name: row.name,
    role: row.role,
    department: row.department || "Engineering",
    bio: row.bio || "",
    photoUrl: row.photo_url || "",
    photoObjectKey: row.photo_object_key || "",
    linkedinUrl: row.linkedin_url || "",
    email: row.email || "",
    sortOrder: Number(row.sort_order ?? 0),
    isPublished: Boolean(row.is_published),
  }));

  return <TeamCmsWorkspace initialMembers={initialMembers} />;
}
