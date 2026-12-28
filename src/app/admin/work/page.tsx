import Link from "next/link";
import { requireAdminPage } from "@/lib/auth/rbac";
import { createServerSupabase } from "@/lib/supabase/server";
import { CATEGORY_LABELS, type CaseCategory } from "@/lib/db/constants";

export const dynamic = "force-dynamic";

export default async function AdminWorkPage() {
  await requireAdminPage(["OWNER", "ADMIN", "EDITOR"]);
  const supabase = await createServerSupabase();
  const { data: docs } = await supabase
    .from("case_studies")
    .select("*")
    .order("updated_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Case Studies CMS</h1>
        <p className="mt-1 text-xs text-neutral-500">Live records from Supabase `public.case_studies`.</p>
      </div>

      <div className="overflow-x-auto border border-neutral-300 bg-white">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-neutral-200 bg-neutral-50 text-neutral-500">
            <tr>
              <th className="px-4 py-3 font-semibold">Title</th>
              <th className="px-4 py-3 font-semibold">Category</th>
              <th className="px-4 py-3 font-semibold">Metric</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Public URL</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200">
            {(docs || []).map((d) => (
              <tr key={d.id}>
                <td className="px-4 py-3 font-semibold">{d.title}</td>
                <td className="px-4 py-3 text-neutral-600">
                  {CATEGORY_LABELS[d.category as CaseCategory] || d.category}
                </td>
                <td className="px-4 py-3 text-emerald-700">{d.headline_metric || "—"}</td>
                <td className="px-4 py-3 font-semibold">{d.status}</td>
                <td className="px-4 py-3">
                  {d.status === "PUBLISHED" ? (
                    <Link href={`/work/${d.slug}`} className="font-semibold underline">
                      /work/{d.slug} ↗
                    </Link>
                  ) : (
                    <span className="text-neutral-400">Draft</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
