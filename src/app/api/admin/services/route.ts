import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/rbac";
import { createServerSupabase } from "@/lib/supabase/server";
import { apiError, zodToApiError } from "@/lib/security/errors";
import { revalidateServices } from "@/lib/cache/revalidate";

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);
}

const createSupabaseServiceSchema = z
  .object({
    title: z.string().trim().min(2).max(120),
    slug: z
      .string()
      .trim()
      .regex(/^[a-z0-9-]+$/)
      .min(2)
      .max(80)
      .optional(),
    shortDesc: z.string().trim().min(5).max(280),
    fullDesc: z.string().trim().max(4000).optional().default(""),
    deliverables: z.array(z.string().trim().min(1).max(120)).max(20).optional().default([]),
    stack: z.array(z.string().trim().min(1).max(40)).max(20).optional().default([]),
    startingPriceUsd: z.coerce.number().int().min(0).default(2500),
    minWeeks: z.coerce.number().int().min(1).max(52).default(2),
    maxWeeks: z.coerce.number().int().min(1).max(104).default(6),
    sortOrder: z.coerce.number().int().min(0).max(999).default(10),
    isPublished: z.boolean().optional().default(true),
  })
  .strict();

export async function GET(req: NextRequest) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN", "EDITOR"]);
  if ("error" in gate) return gate.error;

  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("services")
    .select("*")
    .order("sort_order", { ascending: true });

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

  const parsed = createSupabaseServiceSchema.safeParse(raw);
  if (!parsed.success) return zodToApiError(parsed.error);
  const dto = parsed.data;

  const baseSlug = dto.slug || slugify(dto.title) || `service-${Date.now()}`;
  const supabase = await createServerSupabase();

  const { data: existing } = await supabase
    .from("services")
    .select("id")
    .eq("slug", baseSlug)
    .maybeSingle();

  const finalSlug = existing ? `${baseSlug}-${Date.now().toString(36).slice(-4)}` : baseSlug;

  const { data: created, error } = await supabase
    .from("services")
    .insert({
      title: dto.title,
      slug: finalSlug,
      short_desc: dto.shortDesc,
      full_desc: dto.fullDesc || dto.shortDesc,
      deliverables: dto.deliverables,
      stack: dto.stack,
      starting_price_usd: dto.startingPriceUsd,
      min_weeks: dto.minWeeks,
      max_weeks: Math.max(dto.minWeeks, dto.maxWeeks),
      sort_order: dto.sortOrder,
      is_published: dto.isPublished,
    })
    .select("*")
    .single();

  if (error) {
    if (error.code === "23505") {
      return apiError(409, "SLUG_TAKEN", "A service with this slug already exists.");
    }
    return apiError(500, "INTERNAL_ERROR", error.message);
  }

  revalidateServices(created.slug);
  revalidatePath("/");
  revalidatePath("/services");
  revalidatePath("/admin/services");

  return NextResponse.json(
    { data: created },
    { status: 201, headers: { "Cache-Control": "no-store" } }
  );
}
