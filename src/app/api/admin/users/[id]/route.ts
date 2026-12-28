import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/rbac";
import { User } from "@/lib/db/models";
import { patchUserSchema } from "@/lib/validators/schemas";
import { apiError, zodToApiError } from "@/lib/security/errors";
import { OBJECT_ID_RE } from "@/lib/db/constants";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const gate = await requireAdminApi(req, ["OWNER"]);
  if ("error" in gate) return gate.error;

  const { id } = await params;
  if (!OBJECT_ID_RE.test(id)) return apiError(400, "VALIDATION_ERROR", "Invalid user ID.");

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return apiError(400, "VALIDATION_ERROR", "Invalid JSON body.");
  }

  const parsed = patchUserSchema.safeParse(raw);
  if (!parsed.success) return zodToApiError(parsed.error);
  const dto = parsed.data;

  const target = await User.findById(id);
  if (!target) return apiError(404, "NOT_FOUND", "User not found.");

  if (id === gate.user.id && dto.isActive === false) {
    return apiError(422, "BUSINESS_RULE", "You cannot deactivate your own account.");
  }

  const demotingOwner =
    target.role === "OWNER" &&
    target.isActive &&
    ((dto.role && dto.role !== "OWNER") || dto.isActive === false);

  if (demotingOwner) {
    const activeOwners = await User.countDocuments({ role: "OWNER", isActive: true });
    if (activeOwners <= 1) {
      return apiError(409, "LAST_OWNER", "Cannot demote or deactivate the last active OWNER.");
    }
  }

  if (dto.name !== undefined) target.name = dto.name;
  if (dto.role !== undefined) target.role = dto.role;
  if (dto.isActive !== undefined) target.isActive = dto.isActive;
  await target.save();

  return NextResponse.json(
    {
      id: target._id.toString(),
      email: target.email,
      name: target.name,
      role: target.role,
      isActive: target.isActive,
    },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
