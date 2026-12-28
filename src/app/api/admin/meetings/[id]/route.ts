import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { requireAdminApi } from "@/lib/auth/rbac";
import { LeadActivity, Meeting } from "@/lib/db/models";
import { patchMeetingSchema } from "@/lib/validators/schemas";
import { apiError, zodToApiError } from "@/lib/security/errors";
import { OBJECT_ID_RE } from "@/lib/db/constants";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN"]);
  if ("error" in gate) return gate.error;

  const { id } = await params;
  if (!OBJECT_ID_RE.test(id)) return apiError(400, "VALIDATION_ERROR", "Invalid meeting ID.");

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return apiError(400, "VALIDATION_ERROR", "Invalid JSON body.");
  }

  const parsed = patchMeetingSchema.safeParse(raw);
  if (!parsed.success) return zodToApiError(parsed.error);

  const txResult = await mongoose.connection.transaction<
    | { kind: "not_found" }
    | { kind: "bad_transition" }
    | { kind: "ok"; updated: Record<string, unknown> }
  >(async (session) => {
    const meeting = await Meeting.findById(id).session(session);
    if (!meeting) {
      return { kind: "not_found" };
    }
    if (meeting.status !== "CONFIRMED") {
      return { kind: "bad_transition" };
    }
    meeting.status = parsed.data.status;
    await meeting.save({ session });
    const updated = {
      id: meeting._id.toString(),
      status: meeting.status,
      startsAt: meeting.startsAt,
      endsAt: meeting.endsAt,
    };

    await LeadActivity.create(
      [
        {
          leadId: meeting.leadId,
          authorId: gate.user.id,
          type: "NOTE",
          body: `Meeting marked ${parsed.data.status}`,
        },
      ],
      { session }
    );

    return { kind: "ok", updated };
  });

  if (txResult.kind === "not_found") return apiError(404, "NOT_FOUND", "Meeting not found.");
  if (txResult.kind === "bad_transition") {
    return apiError(
      422,
      "BUSINESS_RULE",
      "Only CONFIRMED meetings can be marked COMPLETED or NO_SHOW."
    );
  }

  return NextResponse.json(txResult.updated, {
    status: 200,
    headers: { "Cache-Control": "no-store" },
  });
}
