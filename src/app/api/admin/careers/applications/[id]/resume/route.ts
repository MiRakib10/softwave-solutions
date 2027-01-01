import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/rbac";
import { createServerSupabase } from "@/lib/supabase/server";
import { apiError } from "@/lib/security/errors";

const EXT_CONTENT_TYPE: Record<string, string> = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN"]);
  if ("error" in gate) return gate.error;

  const { id } = await context.params;
  const supabase = await createServerSupabase();

  const { data: app, error } = await supabase
    .from("job_applications")
    .select("id, name, resume_object_key, resume_file_name")
    .eq("id", id)
    .maybeSingle();

  if (error || !app || !app.resume_object_key) {
    return apiError(404, "NOT_FOUND", "No uploaded CV found for this applicant.");
  }

  const { data: blob, error: dlErr } = await supabase.storage
    .from("career-resumes")
    .download(app.resume_object_key);

  if (dlErr || !blob) {
    return apiError(404, "NOT_FOUND", "Could not retrieve CV file from storage.");
  }

  const ext = (app.resume_object_key.split(".").pop() || "pdf").toLowerCase();
  const contentType = EXT_CONTENT_TYPE[ext] || "application/octet-stream";
  const safeName = (app.resume_file_name || `${app.name}-CV.${ext}`).replace(/[^\w.\-()]/g, "_");
  const bytes = Buffer.from(await blob.arrayBuffer());

  const downloadMode = req.nextUrl.searchParams.get("download") === "1";
  const disposition = downloadMode ? "attachment" : "inline";

  return new NextResponse(bytes, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Content-Disposition": `${disposition}; filename="${safeName}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
