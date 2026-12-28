import { requireAdminPage } from "@/lib/auth/rbac";
import { AdminChatInbox } from "@/components/admin/AdminChatInbox";

export const dynamic = "force-dynamic";

export default async function AdminChatPage() {
  await requireAdminPage(["OWNER", "ADMIN"]);
  return <AdminChatInbox />;
}
