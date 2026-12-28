import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/rbac";
import { User } from "@/lib/db/models";
import { inviteUserSchema } from "@/lib/validators/schemas";
import { apiError, zodToApiError } from "@/lib/security/errors";
import { isDuplicateKeyError } from "@/lib/db/mongoose";

export async function GET(req: NextRequest) {
  const gate = await requireAdminApi(req, ["OWNER"]);
  if ("error" in gate) return gate.error;

  const users = await User.find({})
    .sort({ createdAt: 1 })
    .lean<Array<Record<string, unknown>>>();

  return NextResponse.json(
    {
      data: users.map((u) => ({
        id: String(u._id),
        email: u.email,
        name: u.name,
        role: u.role,
        isActive: Boolean(u.isActive),
        lastLoginAt: u.lastLoginAt ?? null,
        createdAt: u.createdAt,
      })),
    },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(req: NextRequest) {
  const gate = await requireAdminApi(req, ["OWNER"]);
  if ("error" in gate) return gate.error;

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return apiError(400, "VALIDATION_ERROR", "Invalid JSON body.");
  }

  const parsed = inviteUserSchema.safeParse(raw);
  if (!parsed.success) return zodToApiError(parsed.error);

  try {
    const created = await User.create({
      email: parsed.data.email,
      name: parsed.data.name,
      role: parsed.data.role,
      isActive: true,
    });
    return NextResponse.json(
      {
        id: created._id.toString(),
        email: created.email,
        name: created.name,
        role: created.role,
        isActive: created.isActive,
        createdAt: created.createdAt,
      },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    if (isDuplicateKeyError(err, "email")) {
      return apiError(409, "EMAIL_EXISTS", "A user with this email already exists.");
    }
    throw err;
  }
}
