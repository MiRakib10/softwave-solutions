import { cache } from "react";
import { NextRequest, NextResponse } from "next/server";
import { redirect } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase/server";
import { apiError } from "@/lib/security/errors";
import { verifyCsrfOrigin } from "@/lib/security/csrf";
import { checkRateLimit } from "@/lib/integrations/ratelimit";
import type { UserRole } from "@/lib/db/constants";

export interface AuthenticatedAdmin {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

export const getCurrentAdmin = cache(async (): Promise<AuthenticatedAdmin | null> => {
  try {
    const supabase = await createServerSupabase();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (error || !user) return null;

    const { data: adminRow } = await supabase
      .from("admin_users")
      .select("id, email, name, role, is_active")
      .eq("id", user.id)
      .eq("is_active", true)
      .maybeSingle();

    if (!adminRow) return null;
    return {
      id: adminRow.id,
      email: adminRow.email,
      name: adminRow.name,
      role: adminRow.role as UserRole,
    };
  } catch {
    return null;
  }
});

export async function requireAdminPage(allowedRoles: UserRole[]): Promise<AuthenticatedAdmin> {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }
  if (!allowedRoles.includes(admin.role)) {
    redirect("/admin?error=Forbidden");
  }
  return admin;
}

export async function requireAdminApi(
  req: NextRequest,
  allowedRoles: UserRole[],
  rateBucket: "admin" | "presign" = "admin"
): Promise<{ user: AuthenticatedAdmin } | { error: NextResponse }> {
  if (!verifyCsrfOrigin(req)) {
    return { error: apiError(403, "CSRF_ORIGIN_MISMATCH", "Invalid request origin.") };
  }

  const admin = await getCurrentAdmin();
  if (!admin) {
    return { error: apiError(401, "UNAUTHENTICATED", "Authentication required.") };
  }

  if (!allowedRoles.includes(admin.role)) {
    return { error: apiError(403, "FORBIDDEN", "Insufficient permissions.") };
  }

  const rl = await checkRateLimit(rateBucket, admin.id);
  if (!rl.allowed) {
    return {
      error: apiError(429, "RATE_LIMITED", "Too many requests.", {
        headers: { "Retry-After": String(rl.retryAfterSeconds ?? 60) },
      }),
    };
  }

  return { user: admin };
}
