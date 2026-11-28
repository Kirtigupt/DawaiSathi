import { NextRequest, NextResponse } from "next/server";
import {
  createAdminSupabaseClient,
  createRequestSupabaseClient,
} from "@/lib/supabase-server";

export async function GET(request: NextRequest) {
  try {
    const supabase = createRequestSupabaseClient(request);
    if (!supabase) {
      return NextResponse.json({ user: null });
    }

    const {
      data: { user: authUser },
    } = await supabase.auth.getUser();
    if (!authUser) {
      return NextResponse.json({ user: null });
    }

    const client = createAdminSupabaseClient() ?? supabase;
    const [{ data: userRow }, { data: profileRow }] = await Promise.all([
      client
        .from("users")
        .select("phone, explanation_count")
        .eq("id", authUser.id)
        .maybeSingle(),
      client
        .from("profiles")
        .select("role, full_name, phone")
        .eq("id", authUser.id)
        .maybeSingle(),
    ]);

    return NextResponse.json({
      user: {
        id: authUser.id,
        email: authUser.email,
        phone: userRow?.phone || profileRow?.phone || authUser.phone || undefined,
        name:
          profileRow?.full_name ||
          authUser.user_metadata?.full_name ||
          authUser.user_metadata?.name ||
          authUser.email?.split("@")[0] ||
          "",
        avatar_url:
          authUser.user_metadata?.avatar_url ||
          authUser.user_metadata?.picture ||
          "",
        role: profileRow?.role || "patient",
        explanation_count: userRow?.explanation_count ?? 0,
        created_at: authUser.created_at,
      },
    });
  } catch (error) {
    console.error("User profile GET error:", error);
    return NextResponse.json({ user: null });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const supabase = createRequestSupabaseClient(request);
    if (!supabase) {
      return NextResponse.json(
        { error: "Authentication not configured" },
        { status: 503 }
      );
    }

    const {
      data: { user: authUser },
    } = await supabase.auth.getUser();
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const phone =
      typeof body.phone === "string" ? body.phone.trim() : undefined;

    const client = createAdminSupabaseClient() ?? supabase;
    if (phone !== undefined) {
      const { error } = await client
        .from("users")
        .upsert({ id: authUser.id, phone: phone || null }, { onConflict: "id" });
      if (error) {
        return NextResponse.json(
          { error: "Failed to update phone number" },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("User profile PATCH error:", error);
    return NextResponse.json(
      { error: "Failed to update profile" },
      { status: 500 }
    );
  }
}
