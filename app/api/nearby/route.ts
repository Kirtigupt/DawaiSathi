import { NextRequest, NextResponse } from "next/server";

function haversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function buildMapsSearchUrl(lat: number, lng: number, type: string): string {
  const query =
    type === "janaushadhi"
      ? "Jan Aushadhi Kendra"
      : type === "doctor"
      ? "doctor clinic"
      : "pharmacy medical store";
  return `https://www.google.com/maps/search/${encodeURIComponent(query)}/@${lat.toFixed(6)},${lng.toFixed(6)},15z`;
}

export async function POST(request: NextRequest) {
  let body: { lat?: unknown; lng?: unknown; type?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const { lat, lng, type } = body;
  if (
    typeof lat !== "number" ||
    typeof lng !== "number" ||
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180 ||
    typeof type !== "string" ||
    !["pharmacy", "doctor", "janaushadhi"].includes(type)
  ) {
    return NextResponse.json(
      { error: "Valid lat, lng, and type are required" },
      { status: 400 }
    );
  }

  const mapsSearchUrl = buildMapsSearchUrl(lat, lng, type);
  const apiKey = process.env.GOOGLE_MAPS_API_KEY?.trim();

  if (!apiKey) {
    return NextResponse.json({
      configured: false,
      results: [],
      mapsSearchUrl,
    });
  }

  const isKendra = type === "janaushadhi";
  const params = new URLSearchParams({
    location: `${lat},${lng}`,
    radius: isKendra ? "20000" : "10000",
    key: apiKey,
  });
  if (isKendra) {
    params.set("keyword", "Jan Aushadhi Kendra");
  } else {
    params.set("type", type);
  }

  try {
    const res = await fetch(
      `https://maps.googleapis.com/maps/api/place/nearbysearch/json?${params.toString()}`,
      { signal: AbortSignal.timeout(10000) }
    );
    const data = await res.json();

    if (data.status !== "OK" && data.status !== "ZERO_RESULTS") {
      console.error("[nearby] Places API error:", data.status, data.error_message);
      return NextResponse.json({
        configured: true,
        results: [],
        apiStatus: data.status,
        error: data.error_message || `Places lookup failed (${data.status})`,
        mapsSearchUrl,
      });
    }

    type PlaceResult = {
      name: string;
      rating?: number;
      vicinity?: string;
      formatted_address?: string;
      opening_hours?: { open_now?: boolean };
      place_id: string;
      geometry: { location: { lat: number; lng: number } };
    };

    const results = ((data.results ?? []) as PlaceResult[])
      .map((place) => {
        const loc = place.geometry.location;
        const distKm = haversineKm(lat, lng, loc.lat, loc.lng);
        return {
          name: place.name,
          address: place.vicinity || place.formatted_address || null,
          rating: place.rating ?? null,
          distanceKm: distKm,
          distance:
            distKm < 1
              ? `${Math.round(distKm * 1000)} m away`
              : `${distKm.toFixed(1)} km away`,
          open: place.opening_hours?.open_now ?? null,
          mapsUrl: `https://www.google.com/maps/dir/?api=1&destination=${loc.lat},${loc.lng}&destination_place_id=${encodeURIComponent(place.place_id)}`,
        };
      })
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, 6);

    return NextResponse.json({ configured: true, results, mapsSearchUrl });
  } catch (err) {
    console.error("[nearby] Fetch failed:", err);
    return NextResponse.json({
      configured: true,
      results: [],
      error: "Failed to contact Google Places API.",
      mapsSearchUrl,
    });
  }
}
