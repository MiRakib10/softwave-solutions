import { requireAdminPage } from "@/lib/auth/rbac";
import { createServerSupabase } from "@/lib/supabase/server";
import {
  SettingsWorkspace,
  type AdminUserRow,
  type SiteSettingsRow,
} from "@/components/admin/SettingsWorkspace";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const admin = await requireAdminPage(["OWNER", "ADMIN"]);
  const supabase = await createServerSupabase();
  const isOwner = admin.role === "OWNER";

  const [{ data: settings }, { data: users }] = await Promise.all([
    supabase.from("site_settings").select("*").eq("id", "global").maybeSingle(),
    isOwner
      ? supabase.from("admin_users").select("id, email, name, role, is_active").order("created_at", { ascending: true })
      : Promise.resolve({ data: [] }),
  ]);

  const social = (settings?.social_links as Record<string, string> | null) || {};
  const fallbackSettings: SiteSettingsRow = {
    company_name: settings?.company_name || "Softwave Solutions",
    availability_badge: settings?.availability_badge || "Accepting Q1 2027 Projects",
    working_hours_label: settings?.working_hours_label || "Sun–Thu, 10:00 AM – 7:00 PM BST",
    email: settings?.email || "hello@softwavesolution.com",
    phone: settings?.phone || "+880 1700-000000",
    whatsapp_number: settings?.whatsapp_number || "+8801700000000",
    whatsapp_template: settings?.whatsapp_template || "Hello Softwave Solutions!",
    show_whatsapp_widget: settings?.show_whatsapp_widget ?? true,
    show_live_chat_widget: settings?.show_live_chat_widget ?? false,
    chat_offline_message: settings?.chat_offline_message || "Leave a message and we'll reply shortly.",
    bdt_per_usd_rate: Number(settings?.bdt_per_usd_rate ?? 120),
    social_links: {
      facebook: social.facebook || "",
      instagram: social.instagram || "",
      linkedin: social.linkedin || "",
    },
  };

  return (
    <SettingsWorkspace
      initialSettings={fallbackSettings}
      users={(users || []) as AdminUserRow[]}
      isOwner={isOwner}
    />
  );
}
