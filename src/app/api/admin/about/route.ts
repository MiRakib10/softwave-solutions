import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/rbac";
import { createServerSupabase } from "@/lib/supabase/server";
import { apiError, zodToApiError } from "@/lib/security/errors";
import { revalidateSiteSettings, revalidateTeam } from "@/lib/cache/revalidate";

const valueItemSchema = z.object({
  id: z.string().trim().min(1).max(60),
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().min(1).max(500),
});

const patchAboutSchema = z
  .object({
    badge: z.string().trim().min(2).max(140),
    headline: z.string().trim().min(4).max(240),
    intro: z.string().trim().min(5).max(1200),
    missionTitle: z.string().trim().min(4).max(220),
    missionBody: z.string().trim().min(5).max(2000),
    visionTitle: z.string().trim().min(4).max(220),
    visionBody: z.string().trim().min(5).max(2000),
    values: z.array(valueItemSchema).max(12),
  })
  .strict();

export async function PATCH(req: NextRequest) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN"]);
  if ("error" in gate) return gate.error;

  const raw = await req.json().catch(() => null);
  const parsed = patchAboutSchema.safeParse(raw);
  if (!parsed.success) return zodToApiError(parsed.error);

  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("site_settings")
    .update({
      about_content: parsed.data,
      updated_at: new Date().toISOString(),
    })
    .eq("id", "global")
    .select("about_content")
    .single();

  if (error || !data) {
    return apiError(500, "INTERNAL_ERROR", error?.message || "Could not update About content.");
  }

  revalidateSiteSettings();
  revalidateTeam();

  return NextResponse.json(
    { data: data.about_content },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
