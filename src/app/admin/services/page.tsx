import { requireAdminPage } from "@/lib/auth/rbac";
import { createServerSupabase } from "@/lib/supabase/server";
import {
  ServicesCmsWorkspace,
  type AdminServiceItem,
} from "@/components/admin/ServicesCmsWorkspace";

export const dynamic = "force-dynamic";

export default async function AdminServicesPage() {
  await requireAdminPage(["OWNER", "ADMIN", "EDITOR"]);
  const supabase = await createServerSupabase();
  const { data: docs } = await supabase
    .from("services")
    .select("*")
    .order("sort_order", { ascending: true });

  return <ServicesCmsWorkspace initialItems={(docs || []) as AdminServiceItem[]} />;
}
