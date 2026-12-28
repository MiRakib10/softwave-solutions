import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { z } from "zod";
import { getSupabaseConfig } from "@/lib/supabase/server";
import { verifyCsrfOrigin } from "@/lib/security/csrf";

const loginSchema = z
  .object({
    email: z.string().trim().email(),
    password: z.string().min(1),
  })
  .strict();

export async function POST(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json(
      { error: "Request origin mismatch. Reload the page and try again." },
      { status: 403 }
    );
  }

  const { url, key } = getSupabaseConfig();
  if (!url || !key) {
    return NextResponse.json(
      {
        error:
          "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in Vercel Environment Variables. Add them in Vercel Project Settings and redeploy.",
      },
      { status: 500 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please enter a valid email and password." }, { status: 400 });
  }

  // Track cookies in-memory so subsequent queries inside this same request see the fresh session
  const cookieMap = new Map<string, string>(
    req.cookies.getAll().map((c) => [c.name, c.value])
  );
  const cookiesToApply: Array<{ name: string; value: string; options?: Record<string, unknown> }> =
    [];

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return Array.from(cookieMap.entries()).map(([name, value]) => ({ name, value }));
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach((c) => {
          if (c.value) cookieMap.set(c.name, c.value);
          else cookieMap.delete(c.name);
          cookiesToApply.push(c);
        });
      },
    },
  });

  const { data, error: signInErr } = await supabase.auth.signInWithPassword({
    email: parsed.data.email.toLowerCase(),
    password: parsed.data.password,
  });

  if (signInErr || !data.user) {
    return NextResponse.json(
      { error: signInErr?.message || "Invalid email or password." },
      { status: 401 }
    );
  }

  // Verify the authenticated user has an active admin_users record
  const { data: adminRow, error: adminErr } = await supabase
    .from("admin_users")
    .select("id, email, name, role, is_active")
    .eq("id", data.user.id)
    .eq("is_active", true)
    .maybeSingle();

  if (adminErr || !adminRow) {
    await supabase.auth.signOut();
    return NextResponse.json(
      { error: "This account is not authorized for the Softwave Solutions Admin Workspace." },
      { status: 403 }
    );
  }

  const res = NextResponse.json({
    ok: true,
    admin: {
      email: adminRow.email,
      name: adminRow.name,
      role: adminRow.role,
    },
  });

  for (const { name, value, options } of cookiesToApply) {
    res.cookies.set(name, value, options as Parameters<typeof res.cookies.set>[2]);
  }

  return res;
}
