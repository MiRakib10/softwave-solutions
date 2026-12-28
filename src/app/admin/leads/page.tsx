import { requireAdminPage } from "@/lib/auth/rbac";
import { LeadsWorkspace } from "@/components/admin/LeadsWorkspace";

export const dynamic = "force-dynamic";

export default async function AdminLeadsPage() {
  await requireAdminPage(["OWNER", "ADMIN"]);
  return <LeadsWorkspace />;
}
