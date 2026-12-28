import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { requireAdminApi } from "@/lib/auth/rbac";
import { Lead, LeadActivity } from "@/lib/db/models";
import { anonymizeLeadSchema } from "@/lib/validators/schemas";
import { apiError, zodToApiError } from "@/lib/security/errors";
import { OBJECT_ID_RE } from "@/lib/db/constants";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const gate = await requireAdminApi(req, ["OWNER"]);
  if ("error" in gate) return gate.error;

  const { id } = await params;
  if (!OBJECT_ID_RE.test(id)) return apiError(400, "VALIDATION_ERROR", "Invalid lead ID.");

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return apiError(400, "VALIDATION_ERROR", "Invalid JSON body.");
  }

  const parsed = anonymizeLeadSchema.safeParse(raw);
  if (!parsed.success) return zodToApiError(parsed.error);

  const existing = await Lead.findById(id).lean<{
    _id: unknown;
    referenceCode: string;
    anonymizedAt?: Date;
  }>();
  if (!existing) return apiError(404, "NOT_FOUND", "Lead not found.");
  if (existing.anonymizedAt) {
    return NextResponse.json(
      { id, anonymizedAt: existing.anonymizedAt },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }
  if (parsed.data.confirm !== existing.referenceCode) {
    return apiError(400, "VALIDATION_ERROR", "Confirmation code does not match referenceCode.");
  }

  const now = new Date();
  await mongoose.connection.transaction(async (session) => {
    await Lead.updateOne(
      { _id: id },
      {
        $set: {
          name: "Anonymised",
          email: `anon+${id}@invalid.example`,
          projectBrief: "[removed]",
          anonymizedAt: now,
        },
        $unset: {
          phone: "",
          company: "",
          clientTimezone: "",
          referrer: "",
          assignedTo: "",
        },
      },
      { session }
    );

    await LeadActivity.updateMany(
      {
        leadId: id,
        type: mongoose.trusted({ $in: ["NOTE", "EMAIL_SENT", "EMAIL_FAILED"] }),
      },
      { $set: { body: "[removed]" } },
      { session }
    );
  });

  return NextResponse.json(
    { id, anonymizedAt: now },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
