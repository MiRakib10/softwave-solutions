import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/rbac";
import { createServerSupabase } from "@/lib/supabase/server";
import { apiError, zodToApiError } from "@/lib/security/errors";
import { revalidateCaseStudies } from "@/lib/cache/revalidate";
import { CATEGORIES, CASE_STATUSES } from "@/lib/db/constants";

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);
}

const createSupabaseWorkSchema = z
  .object({
    title: z.string().trim().min(2).max(160),
    slug: z
      .string()
      .trim()
      .regex(/^[a-z0-9-]+$/)
      .min(2)
      .max(80)
      .optional(),
    clientName: z.string().trim().max(120).optional().default(""),
    category: z.enum(CATEGORIES),
    year: z.coerce.number().int().min(2015).max(2035).default(new Date().getFullYear()),
    headlineMetric: z.string().trim().max(80).optional().default(""),
    summary: z.string().trim().min(5).max(500),
    challenge: z.string().trim().max(8000).optional().default(""),
    solution: z.string().trim().max(8000).optional().default(""),
    impact: z.string().trim().max(4000).optional().default(""),
    stack: z.array(z.string().trim().min(1).max(40)).max(20).optional().default([]),
    coverImageUrl: z.string().trim().max(1000).optional().nullable(),
    coverObjectKey: z.string().trim().max(500).optional().nullable(),
    coverPreset: z.string().trim().max(60).optional().default("cover-cyber-lime"),
    status: z.enum(CASE_STATUSES).optional().default("PUBLISHED"),
  })
  .strict();

export async function GET(req: NextRequest) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN", "EDITOR"]);
  if ("error" in gate) return gate.error;

  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("case_studies")
    .select("*")
    .order("updated_at", { ascending: false });

  if (error) return apiError(500, "INTERNAL_ERROR", error.message);

  return NextResponse.json(
    { data: data || [] },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(req: NextRequest) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN", "EDITOR"]);
  if ("error" in gate) return gate.error;

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return apiError(400, "VALIDATION_ERROR", "Invalid JSON body.");
  }

  const parsed = createSupabaseWorkSchema.safeParse(raw);
  if (!parsed.success) return zodToApiError(parsed.error);
  const dto = parsed.data;

  const finalSlug = dto.slug || slugify(dto.title) || `project-${Date.now()}`;
  const supabase = await createServerSupabase();

  const { data: created, error } = await supabase
    .from("case_studies")
    .insert({
      title: dto.title,
      slug: finalSlug,
      client_name: dto.clientName || null,
      category: dto.category,
      year: dto.year,
      headline_metric: dto.headlineMetric || null,
      summary: dto.summary,
      challenge: dto.challenge || dto.summary,
      solution: dto.solution || dto.summary,
      impact: dto.impact || dto.headlineMetric || "Delivered on schedule.",
      stack: dto.stack,
      cover_image_url: dto.coverImageUrl || null,
      cover_object_key: dto.coverObjectKey || null,
      cover_preset: dto.coverPreset || "cover-cyber-lime",
      status: dto.status,
      published_at: dto.status === "PUBLISHED" ? new Date().toISOString() : null,
    })
    .select("*")
    .single();

  if (error) {
    if (error.code === "23505") {
      return apiError(409, "SLUG_TAKEN", "A project with this URL slug already exists.");
    }
    return apiError(500, "INTERNAL_ERROR", error.message);
  }

  revalidateCaseStudies(created.slug);
  revalidatePath("/");
  revalidatePath("/work");
  revalidatePath("/admin/work");

  return NextResponse.json(
    { data: created },
    { status: 201, headers: { "Cache-Control": "no-store" } }
  );
}
