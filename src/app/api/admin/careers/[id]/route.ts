import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/rbac";
import { createServerSupabase } from "@/lib/supabase/server";
import { apiError, zodToApiError } from "@/lib/security/errors";
import { revalidateCareers } from "@/lib/cache/revalidate";

const EMPLOYMENT_TYPES = ["FULL_TIME", "PART_TIME", "CONTRACT", "INTERNSHIP"] as const;
const JOB_STATUSES = ["DRAFT", "PUBLISHED", "CLOSED"] as const;

const updateJobSchema = z
  .object({
    title: z.string().trim().min(2).max(160).optional(),
    department: z.string().trim().min(2).max(80).optional(),
    location: z.string().trim().min(2).max(120).optional(),
    employmentType: z.enum(EMPLOYMENT_TYPES).optional(),
    experienceLevel: z.string().trim().min(1).max(80).optional(),
    salaryRange: z.string().trim().max(120).nullable().optional(),
    summary: z.string().trim().min(5).max(500).optional(),
    description: z.string().trim().max(6000).optional(),
    requirements: z.array(z.string().trim().min(1)).optional(),
    benefits: z.array(z.string().trim().min(1)).optional(),
    applyEmail: z.string().trim().email().max(254).nullable().optional().or(z.literal("")),
    applyUrl: z.string().trim().url().max(400).nullable().optional().or(z.literal("")),
    status: z.enum(JOB_STATUSES).optional(),
  })
  .strict();

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN", "EDITOR"]);
  if ("error" in gate) return gate.error;

  const { id } = await context.params;
  const raw = await req.json().catch(() => null);
  const parsed = updateJobSchema.safeParse(raw);
  if (!parsed.success) return zodToApiError(parsed.error);
  const dto = parsed.data;

  const updatePayload: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (dto.title !== undefined) updatePayload.title = dto.title;
  if (dto.department !== undefined) updatePayload.department = dto.department;
  if (dto.location !== undefined) updatePayload.location = dto.location;
  if (dto.employmentType !== undefined) updatePayload.employment_type = dto.employmentType;
  if (dto.experienceLevel !== undefined) updatePayload.experience_level = dto.experienceLevel;
  if (dto.salaryRange !== undefined) updatePayload.salary_range = dto.salaryRange || null;
  if (dto.summary !== undefined) updatePayload.summary = dto.summary;
  if (dto.description !== undefined) updatePayload.description = dto.description;
  if (dto.requirements !== undefined) updatePayload.requirements = dto.requirements;
  if (dto.benefits !== undefined) updatePayload.benefits = dto.benefits;
  if (dto.applyEmail !== undefined) updatePayload.apply_email = dto.applyEmail || null;
  if (dto.applyUrl !== undefined) updatePayload.apply_url = dto.applyUrl || null;
  if (dto.status !== undefined) {
    updatePayload.status = dto.status;
    if (dto.status === "PUBLISHED") {
      updatePayload.published_at = new Date().toISOString();
    }
  }

  const supabase = await createServerSupabase();
  const { data: updated, error } = await supabase
    .from("job_postings")
    .update(updatePayload)
    .eq("id", id)
    .select("*")
    .single();

  if (error || !updated) {
    return apiError(404, "NOT_FOUND", error?.message || "Job posting not found.");
  }

  revalidateCareers();
  return NextResponse.json({ data: updated }, { status: 200 });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN", "EDITOR"]);
  if ("error" in gate) return gate.error;

  const { id } = await context.params;
  const supabase = await createServerSupabase();

  // Collect uploaded CV keys before cascade-deleting applications
  const { data: apps } = await supabase
    .from("job_applications")
    .select("resume_object_key")
    .eq("job_id", id);

  const { error } = await supabase.from("job_postings").delete().eq("id", id);

  if (error) {
    return apiError(500, "INTERNAL_ERROR", error.message || "Could not delete job posting.");
  }

  const keys = (apps || [])
    .map((a) => a.resume_object_key)
    .filter((k): k is string => typeof k === "string" && k.length > 0);
  if (keys.length > 0) {
    await supabase.storage.from("career-resumes").remove(keys);
  }

  revalidateCareers();
  return NextResponse.json({ ok: true }, { status: 200 });
}
