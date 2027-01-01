import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/rbac";
import { createServerSupabase } from "@/lib/supabase/server";
import { apiError, zodToApiError } from "@/lib/security/errors";
import { revalidateTeam } from "@/lib/cache/revalidate";

const createTeamSchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    role: z.string().trim().min(2).max(120),
    department: z.string().trim().min(2).max(80).default("Engineering"),
    bio: z.string().trim().max(1000).default(""),
    photoUrl: z.string().trim().url().max(500).optional().or(z.literal("")),
    photoObjectKey: z.string().trim().max(300).optional().or(z.literal("")),
    linkedinUrl: z.string().trim().url().max(400).optional().or(z.literal("")),
    email: z.string().trim().email().max(254).optional().or(z.literal("")),
    sortOrder: z.coerce.number().int().min(0).max(999).default(0),
    isPublished: z.boolean().default(true),
  })
  .strict();

export async function GET(req: NextRequest) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN", "EDITOR"]);
  if ("error" in gate) return gate.error;

  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("team_members")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) return apiError(500, "INTERNAL_ERROR", "Failed to load team members.");
  return NextResponse.json({ data: data || [] }, { status: 200 });
}

export async function POST(req: NextRequest) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN", "EDITOR"]);
  if ("error" in gate) return gate.error;

  const raw = await req.json().catch(() => null);
  const parsed = createTeamSchema.safeParse(raw);
  if (!parsed.success) return zodToApiError(parsed.error);
  const dto = parsed.data;

  const supabase = await createServerSupabase();
  const { data: created, error } = await supabase
    .from("team_members")
    .insert({
      name: dto.name,
      role: dto.role,
      department: dto.department,
      bio: dto.bio,
      photo_url: dto.photoUrl || null,
      photo_object_key: dto.photoObjectKey || null,
      linkedin_url: dto.linkedinUrl || null,
      email: dto.email || null,
      sort_order: dto.sortOrder,
      is_published: dto.isPublished,
    })
    .select("*")
    .single();

  if (error || !created) {
    return apiError(500, "INTERNAL_ERROR", error?.message || "Failed to add team member.");
  }

  revalidateTeam();
  return NextResponse.json({ data: created }, { status: 201 });
}
