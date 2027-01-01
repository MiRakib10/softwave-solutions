import { requireAdminPage } from "@/lib/auth/rbac";
import { createServerSupabase } from "@/lib/supabase/server";
import {
  CareersCmsWorkspace,
  type AdminJobApplication,
  type AdminJobPosting,
} from "@/components/admin/CareersCmsWorkspace";

export const dynamic = "force-dynamic";

export default async function AdminCareersPage() {
  const admin = await requireAdminPage(["OWNER", "ADMIN", "EDITOR"]);
  const supabase = await createServerSupabase();
  const canSeeApplications = admin.role === "OWNER" || admin.role === "ADMIN";

  const [jobsRes, appsRes] = await Promise.all([
    supabase
      .from("job_postings")
      .select("*")
      .order("created_at", { ascending: false }),
    canSeeApplications
      ? supabase
          .from("job_applications")
          .select("*, job_postings(id, title, department)")
          .order("created_at", { ascending: false })
          .limit(150)
      : Promise.resolve({ data: [] }),
  ]);

  const initialJobs: AdminJobPosting[] = (jobsRes.data || []).map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    department: row.department,
    location: row.location,
    employmentType: row.employment_type,
    experienceLevel: row.experience_level,
    salaryRange: row.salary_range || "",
    summary: row.summary,
    description: row.description || "",
    requirements: row.requirements || [],
    benefits: row.benefits || [],
    applyEmail: row.apply_email || "",
    applyUrl: row.apply_url || "",
    status: row.status,
    publishedAt: row.published_at || row.created_at,
  }));

  const initialApplications: AdminJobApplication[] = (
    (appsRes.data as Array<Record<string, unknown>>) || []
  ).map((row) => {
    const jpRaw = row.job_postings;
    const jp = Array.isArray(jpRaw) ? jpRaw[0] : jpRaw;
    return {
      id: String(row.id),
      jobId: String(row.job_id),
      jobTitle: jp && typeof jp === "object" && "title" in jp ? String(jp.title) : "Removed Role",
      jobDepartment:
        jp && typeof jp === "object" && "department" in jp ? String(jp.department) : "General",
      name: String(row.name),
      email: String(row.email),
      phone: row.phone ? String(row.phone) : undefined,
      portfolioUrl: row.portfolio_url ? String(row.portfolio_url) : undefined,
      resumeUrl: row.resume_url ? String(row.resume_url) : undefined,
      resumeObjectKey: row.resume_object_key ? String(row.resume_object_key) : undefined,
      resumeFileName: row.resume_file_name ? String(row.resume_file_name) : undefined,
      coverNote: String(row.cover_note || ""),
      status: String(row.status) as AdminJobApplication["status"],
      createdAt: String(row.created_at),
    };
  });

  return (
    <CareersCmsWorkspace
      initialJobs={initialJobs}
      initialApplications={initialApplications}
      canSeeApplications={canSeeApplications}
    />
  );
}
