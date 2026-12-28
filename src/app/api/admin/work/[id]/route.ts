import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/rbac";
import { createServerSupabase } from "@/lib/supabase/server";
import { apiError, zodToApiError } from "@/lib/security/errors";
import { revalidateCaseStudies } from "@/lib/cache/revalidate";
import { CATEGORIES, CASE_STATUSES } from "@/lib/db/constants";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const patchSupabaseWorkSchema = z
  .object({
    title: z.string().trim().min(2).max(160).optional(),
    slug: z
      .string()
      .trim()
      .regex(/^[a-z0-9-]+$/)
      .min(2)
      .max(80)
      .optional(),
    clientName: z.string().trim().max(120).nullable().optional(),
    category: z.enum(CATEGORIES).optional(),
    year: z.coerce.number().int().min(2015).max(2035).optional(),
    headlineMetric: z.string().trim().max(80).nullable().optional(),
    summary: z.string().trim().min(5).max(500).optional(),
    challenge: z.string().trim().max(8000).optional(),
    solution: z.string().trim().max(8000).optional(),
    impact: z.string().trim().max(4000).optional(),
    stack: z.array(z.string().trim().min(1).max(40)).max(20).optional(),
    coverImageUrl: z.string().trim().max(1000).nullable().optional(),
    coverObjectKey: z.string().trim().max(500).nullable().optional(),
    coverPreset: z.string().trim().max(60).optional(),
    status: z.enum(CASE_STATUSES).optional(),
  })
  .strict();

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN", "EDITOR"]);
  if ("error" in gate) return gate.error;

  const { id } = await params;
  if (!UUID_RE.test(id)) return apiError(400, "VALIDATION_ERROR", "Invalid project ID.");

  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("case_studies")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) return apiError(500, "INTERNAL_ERROR", error.message);
  if (!data) return apiError(404, "NOT_FOUND", "Project not found.");

  return NextResponse.json({ data }, { status: 200, headers: { "Cache-Control": "no-store" } });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN", "EDITOR"]);
  if ("error" in gate) return gate.error;

  const { id } = await params;
  if (!UUID_RE.test(id)) return apiError(400, "VALIDATION_ERROR", "Invalid project ID.");

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return apiError(400, "VALIDATION_ERROR", "Invalid JSON body.");
  }

  const parsed = patchSupabaseWorkSchema.safeParse(raw);
  if (!parsed.success) return zodToApiError(parsed.error);
  const dto = parsed.data;

  const supabase = await createServerSupabase();
  const { data: existing } = await supabase
    .from("case_studies")
    .select("slug, cover_object_key, published_at")
    .eq("id", id)
    .maybeSingle();

  if (!existing) return apiError(404, "NOT_FOUND", "Project not found.");

  const update: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (dto.title !== undefined) update.title = dto.title;
  if (dto.slug !== undefined) update.slug = dto.slug;
  if (dto.clientName !== undefined) update.client_name = dto.clientName || null;
  if (dto.category !== undefined) update.category = dto.category;
  if (dto.year !== undefined) update.year = dto.year;
  if (dto.headlineMetric !== undefined) update.headline_metric = dto.headlineMetric || null;
  if (dto.summary !== undefined) update.summary = dto.summary;
  if (dto.challenge !== undefined) update.challenge = dto.challenge;
  if (dto.solution !== undefined) update.solution = dto.solution;
  if (dto.impact !== undefined) update.impact = dto.impact;
  if (dto.stack !== undefined) update.stack = dto.stack;
  if (dto.coverImageUrl !== undefined) update.cover_image_url = dto.coverImageUrl || null;
  if (dto.coverObjectKey !== undefined) update.cover_object_key = dto.coverObjectKey || null;
  if (dto.coverPreset !== undefined) update.cover_preset = dto.coverPreset;
  if (dto.status !== undefined) {
    update.status = dto.status;
    if (dto.status === "PUBLISHED" && !existing.published_at) {
      update.published_at = new Date().toISOString();
    }
  }

  const { data: updated, error } = await supabase
    .from("case_studies")
    .update(update)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    if (error.code === "23505") {
      return apiError(409, "SLUG_TAKEN", "A project with this URL slug already exists.");
    }
    return apiError(500, "INTERNAL_ERROR", error.message);
  }

  // Clean up replaced storage image to avoid orphaned files
  if (
    dto.coverObjectKey !== undefined &&
    existing.cover_object_key &&
    dto.coverObjectKey !== existing.cover_object_key
  ) {
    await supabase.storage.from("portfolio-media").remove([existing.cover_object_key]);
  }

  revalidateCaseStudies(updated.slug, existing.slug);
  revalidatePath("/");
  revalidatePath("/work");
  revalidatePath("/admin/work");

  return NextResponse.json(
    { data: updated },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN", "EDITOR"]);
  if ("error" in gate) return gate.error;

  const { id } = await params;
  if (!UUID_RE.test(id)) return apiError(400, "VALIDATION_ERROR", "Invalid project ID.");

  const supabase = await createServerSupabase();
  const { data: existing } = await supabase
    .from("case_studies")
    .select("slug, cover_object_key")
    .eq("id", id)
    .maybeSingle();

  if (!existing) return apiError(404, "NOT_FOUND", "Project not found.");

  const { error } = await supabase.from("case_studies").delete().eq("id", id);
  if (error) return apiError(500, "INTERNAL_ERROR", error.message);

  if (existing.cover_object_key) {
    await supabase.storage.from("portfolio-media").remove([existing.cover_object_key]);
  }

  revalidateCaseStudies(existing.slug);
  revalidatePath("/");
  revalidatePath("/work");
  revalidatePath("/admin/work");

  return NextResponse.json({ deleted: true, id }, { status: 200 });
}
