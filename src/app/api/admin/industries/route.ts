import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/rbac";
import { createServerSupabase } from "@/lib/supabase/server";
import { apiError, zodToApiError } from "@/lib/security/errors";
import { revalidateIndustries } from "@/lib/cache/revalidate";

const createIndustrySchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    subtitle: z.string().trim().min(2).max(140),
    categoryLabel: z.string().trim().min(2).max(100),
    description: z.string().trim().min(5).max(1000),
    features: z.array(z.string().trim().min(1).max(80)).max(16).default([]),
    iconKey: z.string().trim().min(1).max(40).default("layers"),
    accentColor: z.string().trim().min(1).max(24).default("teal"),
    sortOrder: z.coerce.number().int().min(0).max(999).default(10),
    isPublished: z.boolean().default(true),
  })
  .strict();

export async function GET(req: NextRequest) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN", "EDITOR"]);
  if ("error" in gate) return gate.error;

  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("industries")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) return apiError(500, "INTERNAL_ERROR", "Failed to load industries.");
  return NextResponse.json({ data: data || [] }, { status: 200 });
}

export async function POST(req: NextRequest) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN", "EDITOR"]);
  if ("error" in gate) return gate.error;

  const raw = await req.json().catch(() => null);
  const parsed = createIndustrySchema.safeParse(raw);
  if (!parsed.success) return zodToApiError(parsed.error);
  const dto = parsed.data;

  const supabase = await createServerSupabase();
  const { data: created, error } = await supabase
    .from("industries")
    .insert({
      name: dto.name,
      subtitle: dto.subtitle,
      category_label: dto.categoryLabel.toUpperCase(),
      description: dto.description,
      features: dto.features,
      icon_key: dto.iconKey,
      accent_color: dto.accentColor,
      sort_order: dto.sortOrder,
      is_published: dto.isPublished,
    })
    .select("*")
    .single();

  if (error || !created) {
    return apiError(500, "INTERNAL_ERROR", error?.message || "Failed to add industry.");
  }

  revalidateIndustries();
  return NextResponse.json({ data: created }, { status: 201 });
}
