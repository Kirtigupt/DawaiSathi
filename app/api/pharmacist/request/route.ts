import { NextRequest, NextResponse } from "next/server";
import { normalizeLanguage } from "@/lib/ai";
import {
  createAdminSupabaseClient,
  createRequestSupabaseClient,
} from "@/lib/supabase-server";

export async function GET(request: NextRequest) {
  try {
    const supabase = createRequestSupabaseClient(request);
    if (!supabase) {
      return NextResponse.json({ requests: [], configured: false });
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const client = createAdminSupabaseClient() ?? supabase;
    const { data, error } = await client
      .from("callback_requests")
      .select("*")
      .eq("patient_id", user.id)
      .order("created_at", { ascending: false })
      .limit(20);

    if (error) {
      console.error("Pharmacist request list error:", error);
      return NextResponse.json(
        { error: "Failed to load consultation requests" },
        { status: 500 }
      );
    }

    return NextResponse.json({ requests: data ?? [], configured: true });
  } catch (err) {
    console.error("Pharmacist GET error:", err);
    return NextResponse.json(
      { error: "Failed to load consultation requests" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = createRequestSupabaseClient(request);
    if (!supabase) {
      return NextResponse.json(
        {
          error:
            "Pharmacist service requires Supabase configuration in environment.",
        },
        { status: 503 }
      );
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json(
        { error: "Please sign in to request a pharmacist consultation." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const {
      medicine_name,
      language,
      explanation,
      phone,
    }: {
      medicine_name?: string;
      language?: string;
      explanation?: string;
      phone?: string;
    } = body;

    if (!medicine_name || !medicine_name.trim()) {
      return NextResponse.json(
        { error: "Medicine name is required." },
        { status: 400 }
      );
    }

    const cleanPhone = (phone || user.phone || "").trim();
    if (cleanPhone && cleanPhone.replace(/\D/g, "").length < 10) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit mobile number." },
        { status: 400 }
      );
    }

    const normalizedLang = normalizeLanguage(language);
    const client = createAdminSupabaseClient() ?? supabase;

    // Save phone on user record if provided
    if (cleanPhone) {
      await client
        .from("users")
        .upsert({ id: user.id, phone: cleanPhone }, { onConflict: "id" });
    }

    const { data, error } = await client
      .from("callback_requests")
      .insert({
        patient_id: user.id,
        patient_phone: cleanPhone || null,
        medicine_name: medicine_name.trim(),
        language: normalizedLang,
        explanation: explanation || null,
        status: "pending",
      })
      .select("*")
      .single();

    if (error) {
      console.error("Callback request insert failed:", error);
      return NextResponse.json(
        { error: "Could not submit callback request. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json({ request: data, ok: true });
  } catch (err) {
    console.error("Pharmacist POST error:", err);
    return NextResponse.json(
      { error: "Failed to submit consultation request" },
      { status: 500 }
    );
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
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id, status } = await request.json();
    if (!id || status !== "cancelled") {
      return NextResponse.json({ error: "Invalid update" }, { status: 400 });
    }

    const client = createAdminSupabaseClient() ?? supabase;
    const { data, error } = await client
      .from("callback_requests")
      .update({ status: "cancelled" })
      .eq("id", id)
      .eq("patient_id", user.id)
      .eq("status", "pending")
      .select("*")
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: "Could not cancel request" },
        { status: 400 }
      );
    }

    return NextResponse.json({ request: data });
  } catch {
    return NextResponse.json(
      { error: "Failed to update request" },
      { status: 500 }
    );
  }
}
