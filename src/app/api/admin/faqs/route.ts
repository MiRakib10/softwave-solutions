import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/rbac";
import { createServerSupabase } from "@/lib/supabase/server";
import { apiError, zodToApiError } from "@/lib/security/errors";
import { revalidateFaqs } from "@/lib/cache/revalidate";

const createFaqSchema = z
  .object({
    question: z.string().trim().min(5).max(300),
    answer: z.string().trim().min(5).max(3000),
    sortOrder: z.coerce.number().int().min(0).max(999).default(10),
    isPublished: z.boolean().default(true),
  })
  .strict();

export async function GET(req: NextRequest) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN", "EDITOR"]);
  if ("error" in gate) return gate.error;

  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("faqs")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) return apiError(500, "INTERNAL_ERROR", "Failed to load FAQs.");
  return NextResponse.json({ data: data || [] }, { status: 200 });
}

export async function POST(req: NextRequest) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN", "EDITOR"]);
  if ("error" in gate) return gate.error;

  const raw = await req.json().catch(() => null);
  const parsed = createFaqSchema.safeParse(raw);
  if (!parsed.success) return zodToApiError(parsed.error);
  const dto = parsed.data;

  const supabase = await createServerSupabase();
  const { data: created, error } = await supabase
    .from("faqs")
    .insert({
      question: dto.question,
      answer: dto.answer,
      sort_order: dto.sortOrder,
      is_published: dto.isPublished,
    })
    .select("*")
    .single();

  if (error || !created) {
    return apiError(500, "INTERNAL_ERROR", error?.message || "Failed to add FAQ.");
  }

  revalidateFaqs();
  return NextResponse.json({ data: created }, { status: 201 });
}
