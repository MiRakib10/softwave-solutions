import { requireAdminPage } from "@/lib/auth/rbac";
import { createServerSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const admin = await requireAdminPage(["OWNER", "ADMIN"]);
  const supabase = await createServerSupabase();
  const isOwner = admin.role === "OWNER";

  const [{ data: settings }, { data: users }] = await Promise.all([
    supabase.from("site_settings").select("*").eq("id", "global").maybeSingle(),
    isOwner
      ? supabase.from("admin_users").select("*").order("created_at", { ascending: true })
      : Promise.resolve({ data: [] }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Site &amp; Team Settings</h1>
        <p className="mt-1 text-xs text-neutral-500">Live configuration stored in Supabase.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="border border-neutral-300 bg-white p-6 text-xs">
          <h2 className="font-display text-base font-bold">Global Site Config</h2>
          <dl className="mt-4 space-y-2.5">
            <div className="flex justify-between">
              <dt className="text-neutral-500">Company</dt>
              <dd className="font-semibold">{settings?.company_name}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-neutral-500">Availability Badge</dt>
              <dd className="font-semibold">{settings?.availability_badge}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-neutral-500">BDT per USD Rate</dt>
              <dd className="font-semibold">{settings?.bdt_per_usd_rate}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-neutral-500">WhatsApp Widget</dt>
              <dd className="font-semibold">{settings?.show_whatsapp_widget ? "Enabled" : "Disabled"}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-neutral-500">Live Chat Widget</dt>
              <dd className="font-semibold">{settings?.show_live_chat_widget ? "Enabled" : "Disabled"}</dd>
            </div>
          </dl>
        </section>

        {isOwner && (
          <section className="border border-neutral-300 bg-white p-6 text-xs">
            <h2 className="font-display text-base font-bold">Admin Accounts (OWNER)</h2>
            <ul className="mt-4 space-y-2">
              {(users || []).map((u) => (
                <li key={u.id} className="flex items-center justify-between border-b border-neutral-100 pb-2">
                  <span>{u.email}</span>
                  <span className="border border-neutral-300 px-2 py-0.5 font-semibold">
                    {u.role} · {u.is_active ? "Active" : "Inactive"}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
