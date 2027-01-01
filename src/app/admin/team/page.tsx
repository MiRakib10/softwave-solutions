import { requireAdminPage } from "@/lib/auth/rbac";
import { createServerSupabase } from "@/lib/supabase/server";
import {
  DEFAULT_ABOUT_CONTENT,
  type AboutValueItem,
  type PublicAboutContent,
} from "@/lib/services/public-data";
import { TeamCmsWorkspace, type AdminTeamMember } from "@/components/admin/TeamCmsWorkspace";

export const dynamic = "force-dynamic";

export default async function AdminTeamPage() {
  const admin = await requireAdminPage(["OWNER", "ADMIN", "EDITOR"]);
  const supabase = await createServerSupabase();
  const canEditAboutContent = admin.role === "OWNER" || admin.role === "ADMIN";

  const [{ data: teamRows }, { data: settingsRow }] = await Promise.all([
    supabase
      .from("team_members")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true }),
    supabase
      .from("site_settings")
      .select("about_content")
      .eq("id", "global")
      .maybeSingle(),
  ]);

  const initialMembers: AdminTeamMember[] = (teamRows || []).map((row) => ({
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

  const rawAbout = settingsRow?.about_content as Partial<PublicAboutContent> | null;
  const initialAbout: PublicAboutContent =
    rawAbout && typeof rawAbout === "object"
      ? {
          ...DEFAULT_ABOUT_CONTENT,
          ...rawAbout,
          values: Array.isArray(rawAbout.values)
            ? (rawAbout.values as AboutValueItem[])
            : DEFAULT_ABOUT_CONTENT.values,
        }
      : DEFAULT_ABOUT_CONTENT;

  return (
    <TeamCmsWorkspace
      initialMembers={initialMembers}
      initialAbout={initialAbout}
      canEditAboutContent={canEditAboutContent}
    />
  );
}
