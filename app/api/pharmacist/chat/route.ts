import { NextRequest, NextResponse } from "next/server";
import {
  createAdminSupabaseClient,
  createRequestSupabaseClient,
} from "@/lib/supabase-server";

export async function GET(request: NextRequest) {
  try {
    const supabase = createRequestSupabaseClient(request);
    if (!supabase) {
      return NextResponse.json({ messages: [] });
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const requestId = searchParams.get("requestId");
    if (!requestId) {
      return NextResponse.json(
        { error: "requestId is required" },
        { status: 400 }
      );
    }

    const client = createAdminSupabaseClient() ?? supabase;
    const { data: reqRow } = await client
      .from("callback_requests")
      .select("id, patient_id, pharmacist_id")
      .eq("id", requestId)
      .maybeSingle();

    if (
      !reqRow ||
      (reqRow.patient_id !== user.id && reqRow.pharmacist_id !== user.id)
    ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { data, error } = await client
      .from("chats")
      .select("*")
      .eq("callback_request_id", requestId)
      .order("created_at", { ascending: true });

    if (error) {
      return NextResponse.json(
        { error: "Failed to load messages" },
        { status: 500 }
      );
    }

    return NextResponse.json({ messages: data ?? [] });
  } catch {
    return NextResponse.json(
      { error: "Failed to load messages" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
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

    const { requestId, message } = await request.json();
    if (!requestId || typeof message !== "string" || !message.trim()) {
      return NextResponse.json(
        { error: "requestId and message are required" },
        { status: 400 }
      );
    }

    const client = createAdminSupabaseClient() ?? supabase;
    const { data: reqRow } = await client
      .from("callback_requests")
      .select("id, patient_id, pharmacist_id")
      .eq("id", requestId)
      .maybeSingle();

    if (!reqRow) {
      return NextResponse.json(
        { error: "Consultation request not found" },
        { status: 404 }
      );
    }

    let senderRole: "patient" | "pharmacist";
    if (reqRow.patient_id === user.id) {
      senderRole = "patient";
    } else if (reqRow.pharmacist_id === user.id) {
      senderRole = "pharmacist";
    } else {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { data, error } = await client
      .from("chats")
      .insert({
        callback_request_id: requestId,
        sender_id: user.id,
        sender_role: senderRole,
        message: message.trim(),
      })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json(
        { error: "Failed to send message" },
        { status: 500 }
      );
    }

    return NextResponse.json({ message: data });
  } catch {
    return NextResponse.json(
      { error: "Failed to send message" },
      { status: 500 }
    );
  }
}
