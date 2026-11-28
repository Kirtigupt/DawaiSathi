import { NextRequest, NextResponse } from "next/server";
import {
  createAdminSupabaseClient,
  createRequestSupabaseClient,
} from "@/lib/supabase-server";

export async function GET(request: NextRequest) {
  try {
    const supabase = createRequestSupabaseClient(request);
    if (!supabase) {
      return NextResponse.json(
        { error: "Authentication not configured", authenticated: false },
        { status: 401 }
      );
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json(
        { error: "Authentication required", authenticated: false },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q")?.trim();
    const language = searchParams.get("language")?.trim().toLowerCase();

    const client = createAdminSupabaseClient() ?? supabase;
    let query = client
      .from("explanations")
      .select("id, user_id, medicine_name, language, explanation_text, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(100);

    if (language && language !== "all") {
      query = query.eq("language", language);
    }
    if (q) {
      query = query.ilike("medicine_name", `%${q}%`);
    }

    const { data, error } = await query;
    if (error) {
      console.error("History fetch failed:", error);
      return NextResponse.json(
        { error: "Failed to load history" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      authenticated: true,
      explanations: data ?? [],
    });
  } catch (error) {
    console.error("History GET error:", error);
    return NextResponse.json(
      { error: "Failed to load history" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const supabase = createRequestSupabaseClient(request);
    if (!supabase) {
      return NextResponse.json(
        { error: "Authentication not configured" },
        { status: 401 }
      );
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const clearAll = searchParams.get("all") === "true";

    const client = createAdminSupabaseClient() ?? supabase;

    if (clearAll) {
      const { error } = await client
        .from("explanations")
        .delete()
        .eq("user_id", user.id);
      if (error) {
        return NextResponse.json(
          { error: "Failed to clear history" },
          { status: 500 }
        );
      }
      return NextResponse.json({ ok: true });
    }

    if (!id) {
      return NextResponse.json(
        { error: "Explanation id is required" },
        { status: 400 }
      );
    }

    const { error } = await client
      .from("explanations")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) {
      return NextResponse.json(
        { error: "Failed to delete history entry" },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("History DELETE error:", error);
    return NextResponse.json(
      { error: "Failed to delete history entry" },
      { status: 500 }
    );
  }
}
