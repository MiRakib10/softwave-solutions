import Link from "next/link";
import { requireAdminPage } from "@/lib/auth/rbac";
import { createServerSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminServicesPage() {
  await requireAdminPage(["OWNER", "ADMIN", "EDITOR"]);
  const supabase = await createServerSupabase();
  const { data: docs } = await supabase
    .from("services")
    .select("*")
    .order("sort_order", { ascending: true });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Services CMS</h1>
        <p className="mt-1 text-xs text-neutral-500">Live records from Supabase `public.services`.</p>
      </div>

      <div className="overflow-x-auto border border-neutral-300 bg-white">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-neutral-200 bg-neutral-50 text-neutral-500">
            <tr>
              <th className="px-4 py-3 font-semibold">Order</th>
              <th className="px-4 py-3 font-semibold">Title</th>
              <th className="px-4 py-3 font-semibold">Starting Price</th>
              <th className="px-4 py-3 font-semibold">Timeline</th>
              <th className="px-4 py-3 font-semibold">State</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200">
            {(docs || []).map((d) => (
              <tr key={d.id}>
                <td className="px-4 py-3 font-mono">{d.sort_order}</td>
                <td className="px-4 py-3 font-semibold">
                  <Link href={`/services/${d.slug}`} className="underline-offset-4 hover:underline">
                    {d.title}
                  </Link>
                </td>
                <td className="px-4 py-3">${Number(d.starting_price_usd ?? 0).toLocaleString()}</td>
                <td className="px-4 py-3">
                  {d.min_weeks}–{d.max_weeks} wks
                </td>
                <td className="px-4 py-3">
                  {d.archived_at ? "Archived" : d.is_published ? "Published" : "Draft"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
