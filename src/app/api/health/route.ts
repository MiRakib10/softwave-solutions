import { NextResponse } from "next/server";
import { createPublicSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const time = new Date().toISOString();
  const supabase = createPublicSupabase();
  if (!supabase) {
    return NextResponse.json(
      { status: "degraded", db: "down", time },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
  const { error } = await supabase.from("site_settings").select("id").limit(1);
  if (error) {
    return NextResponse.json(
      { status: "degraded", db: "down", time },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
  return NextResponse.json(
    { status: "ok", db: "up", provider: "supabase", time },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
