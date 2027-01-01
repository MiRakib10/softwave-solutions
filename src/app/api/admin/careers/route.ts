import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/rbac";
import { createServerSupabase } from "@/lib/supabase/server";
import { apiError, zodToApiError } from "@/lib/security/errors";
import { revalidateCareers } from "@/lib/cache/revalidate";

const EMPLOYMENT_TYPES = ["FULL_TIME", "PART_TIME", "CONTRACT", "INTERNSHIP"] as const;
const JOB_STATUSES = ["DRAFT", "PUBLISHED", "CLOSED"] as const;

const createJobSchema = z
  .object({
    title: z.string().trim().min(2).max(160),
    slug: z.string().trim().max(160).optional(),
    department: z.string().trim().min(2).max(80).default("Engineering"),
    location: z.string().trim().min(2).max(120).default("Dhaka / Remote"),
    employmentType: z.enum(EMPLOYMENT_TYPES).default("FULL_TIME"),
    experienceLevel: z.string().trim().min(1).max(80).default("Mid-Senior"),
    salaryRange: z.string().trim().max(120).optional().or(z.literal("")),
    summary: z.string().trim().min(5).max(500),
    description: z.string().trim().max(6000).default(""),
    requirements: z.array(z.string().trim().min(1)).default([]),
    benefits: z.array(z.string().trim().min(1)).default([]),
    applyEmail: z.string().trim().email().max(254).optional().or(z.literal("")),
    applyUrl: z.string().trim().url().max(400).optional().or(z.literal("")),
    status: z.enum(JOB_STATUSES).default("PUBLISHED"),
  })
  .strict();

function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 90) || `role-${Date.now()}`
  );
}

export async function GET(req: NextRequest) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN", "EDITOR"]);
  if ("error" in gate) return gate.error;

  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("job_postings")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return apiError(500, "INTERNAL_ERROR", "Failed to load job postings.");
  return NextResponse.json({ data: data || [] }, { status: 200 });
}

export async function POST(req: NextRequest) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN", "EDITOR"]);
  if ("error" in gate) return gate.error;

  const raw = await req.json().catch(() => null);
  const parsed = createJobSchema.safeParse(raw);
  if (!parsed.success) return zodToApiError(parsed.error);
  const dto = parsed.data;

  const supabase = await createServerSupabase();
  const baseSlug = slugify(dto.slug || dto.title);

  // Ensure slug uniqueness
  const { data: existing } = await supabase
    .from("job_postings")
    .select("id")
    .eq("slug", baseSlug)
    .maybeSingle();

  const finalSlug = existing ? `${baseSlug}-${Date.now().toString(36).slice(-4)}` : baseSlug;

  const { data: created, error } = await supabase
    .from("job_postings")
    .insert({
      slug: finalSlug,
      title: dto.title,
      department: dto.department,
      location: dto.location,
      employment_type: dto.employmentType,
      experience_level: dto.experienceLevel,
      salary_range: dto.salaryRange || null,
      summary: dto.summary,
      description: dto.description,
      requirements: dto.requirements,
      benefits: dto.benefits,
      apply_email: dto.applyEmail || null,
      apply_url: dto.applyUrl || null,
      status: dto.status,
      published_at: dto.status === "PUBLISHED" ? new Date().toISOString() : null,
    })
    .select("*")
    .single();

  if (error || !created) {
    return apiError(500, "INTERNAL_ERROR", error?.message || "Failed to create job posting.");
  }

  revalidateCareers();
  return NextResponse.json({ data: created }, { status: 201 });
}
