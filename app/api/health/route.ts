import { NextResponse } from "next/server";
import { hasGoogleApiKey } from "@/lib/ai";
import { JANAUSHADHI_TOTAL_COUNT } from "@/lib/janaushadhi";
import {
  isSupabaseAdminConfigured,
  isSupabaseConfigured,
} from "@/lib/supabase-server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    app: "DawaiSathi",
    paymentsEnabled: false,
    capabilities: {
      aiExplain: hasGoogleApiKey(),
      aiChat: Boolean(process.env.SARVAM_API_KEY) || hasGoogleApiKey(),
      supabaseAuth: isSupabaseConfigured(),
      supabaseAdmin: isSupabaseAdminConfigured(),
      nearbyPlaces: Boolean(process.env.GOOGLE_MAPS_API_KEY),
      janaushadhiProducts: JANAUSHADHI_TOTAL_COUNT,
    },
  });
}
