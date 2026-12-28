import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/rbac";
import { Lead, LeadActivity } from "@/lib/db/models";
import { leadNoteSchema } from "@/lib/validators/schemas";
import { apiError, zodToApiError } from "@/lib/security/errors";
import { OBJECT_ID_RE } from "@/lib/db/constants";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN"]);
  if ("error" in gate) return gate.error;

  const { id } = await params;
  if (!OBJECT_ID_RE.test(id)) return apiError(400, "VALIDATION_ERROR", "Invalid lead ID.");

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return apiError(400, "VALIDATION_ERROR", "Invalid JSON body.");
  }

  const parsed = leadNoteSchema.safeParse(raw);
  if (!parsed.success) return zodToApiError(parsed.error);

  const lead = await Lead.findById(id).lean<{ _id: unknown; anonymizedAt?: Date }>();
  if (!lead) return apiError(404, "NOT_FOUND", "Lead not found.");
  if (lead.anonymizedAt) {
    return apiError(422, "BUSINESS_RULE", "Cannot add notes to an anonymised lead.");
  }

  const activity = await LeadActivity.create({
    leadId: id,
    authorId: gate.user.id,
    type: "NOTE",
    body: parsed.data.body,
  });

  return NextResponse.json(
    {
      id: activity._id.toString(),
      type: activity.type,
      body: activity.body,
      authorId: gate.user.id,
      createdAt: activity.createdAt,
    },
    { status: 201, headers: { "Cache-Control": "no-store" } }
  );
}
