import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/supabase-server";

const VALID_NEARBY_TYPES = [
  "pharmacy",
  "hospital",
  "clinic",
  "doctor",
  "janaushadhi",
] as const;

type NearbyType = (typeof VALID_NEARBY_TYPES)[number];

const GEOAPIFY_CATEGORIES: Record<NearbyType, string> = {
  pharmacy: "healthcare.pharmacy",
  hospital: "healthcare.hospital",
  clinic: "healthcare.clinic_or_praxis",
  doctor: "healthcare.doctor,healthcare.dentist",
  janaushadhi: "healthcare.pharmacy",
};

const SEARCH_RADII_METERS: Record<NearbyType, number> = {
  pharmacy: 10000, // 10 km
  hospital: 15000, // 15 km
  clinic: 10000,   // 10 km
  doctor: 10000,   // 10 km
  janaushadhi: 20000, // 20 km
};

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

function buildSearchMapUrl(lat: number, lng: number, type: NearbyType): string {
  const term =
    type === "janaushadhi"
      ? "Jan Aushadhi Kendra"
      : type === "hospital"
      ? "hospital emergency"
      : type === "clinic"
      ? "medical clinic"
      : type === "doctor"
      ? "doctor clinic"
      : "pharmacy medical store";
  return `https://www.openstreetmap.org/search?query=${encodeURIComponent(
    term
  )}#map=14/${lat.toFixed(6)}/${lng.toFixed(6)}`;
}

interface GeoapifyFeature {
  type: string;
  properties: {
    name?: string;
    formatted?: string;
    address_line1?: string;
    address_line2?: string;
    street?: string;
    housenumber?: string;
    city?: string;
    state?: string;
    postcode?: string;
    country?: string;
    categories?: string[];
    distance?: number;
    lat: number;
    lon: number;
    place_id?: string;
    contact?: {
      phone?: string;
      email?: string;
    };
    datasource?: {
      raw?: {
        phone?: string;
        opening_hours?: string;
      };
    };
  };
  geometry: {
    type: string;
    coordinates: [number, number]; // [lon, lat]
  };
}

export async function POST(request: NextRequest) {
  // 1. Authenticate user
  const user = await getAuthenticatedUser(request);

  if (!user) {
    return NextResponse.json(
      { error: "Authentication required. Please sign in to find nearby healthcare places." },
      { status: 401 }
    );
  }

  // 2. Parse & validate request payload
  let body: { lat?: unknown; lng?: unknown; type?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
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
    lng > 180
  ) {
    return NextResponse.json(
      {
        error:
          "Valid latitude (-90 to 90) and longitude (-180 to 180) coordinates are required.",
      },
      { status: 400 }
    );
  }

  if (
    typeof type !== "string" ||
    !VALID_NEARBY_TYPES.includes(type as NearbyType)
  ) {
    return NextResponse.json(
      {
        error: `Invalid type. Supported types are: ${VALID_NEARBY_TYPES.join(
          ", "
        )}.`,
      },
      { status: 400 }
    );
  }

  const nearbyType = type as NearbyType;
  const searchMapUrl = buildSearchMapUrl(lat, lng, nearbyType);
  const apiKey = (
    process.env.GEOAPIFY_API_KEY || process.env.NEXT_PUBLIC_GEOAPIFY_API_KEY
  )?.trim();

  // If Geoapify API key is not configured, return graceful fallback
  if (!apiKey) {
    return NextResponse.json({
      configured: false,
      provider: "geoapify",
      results: [],
      searchMapUrl,
      message:
        "Geoapify Places API is not configured on the server. Please add GEOAPIFY_API_KEY.",
    });
  }

  const categories = GEOAPIFY_CATEGORIES[nearbyType];
  const radius = SEARCH_RADII_METERS[nearbyType];

  // Construct Geoapify Places API v2 URL (note: Geoapify uses lon,lat)
  const apiUrl = new URL("https://api.geoapify.com/v2/places");
  apiUrl.searchParams.set("categories", categories);
  apiUrl.searchParams.set("filter", `circle:${lng},${lat},${radius}`);
  apiUrl.searchParams.set("bias", `proximity:${lng},${lat}`);
  apiUrl.searchParams.set("limit", "20");
  apiUrl.searchParams.set("apiKey", apiKey);

  if (nearbyType === "janaushadhi") {
    apiUrl.searchParams.set("name", "Jan Aushadhi");
  }

  try {
    const res = await fetch(apiUrl.toString(), {
      signal: AbortSignal.timeout(10000),
      headers: { Accept: "application/json" },
    });

    if (!res.ok) {
      if (res.status === 404) {
        return NextResponse.json({
          configured: true,
          provider: "geoapify",
          type: nearbyType,
          results: [],
          searchMapUrl,
        });
      }
      const errText = await res.text().catch(() => "");
      console.error("[geoapify] Places API HTTP error:", res.status, errText);
      return NextResponse.json({
        configured: true,
        provider: "geoapify",
        results: [],
        error: `Geoapify Places lookup failed with status ${res.status}.`,
        searchMapUrl,
      });
    }

    const data = await res.json();
    const features: GeoapifyFeature[] = Array.isArray(data?.features)
      ? data.features
      : [];

    const results = features
      .filter((f) => {
        const props = f.properties || {};
        const cats = props.categories || [];
        // For clinics, exclude any places that are primarily hospitals or pharmacies
        if (nearbyType === "clinic") {
          if (
            cats.includes("healthcare.hospital") ||
            cats.includes("healthcare.pharmacy")
          ) {
            return false;
          }
        }
        return true;
      })
      .map((f) => {
        const props = f.properties || {};
        const pLat = props.lat ?? f.geometry?.coordinates?.[1];
        const pLng = props.lon ?? f.geometry?.coordinates?.[0];

        // Use Geoapify's calculated distance or fallback to haversineKm
        const distKm =
          typeof props.distance === "number"
            ? props.distance / 1000
            : typeof pLat === "number" && typeof pLng === "number"
            ? haversineKm(lat, lng, pLat, pLng)
            : 0;

        const distMeters =
          typeof props.distance === "number"
            ? Math.round(props.distance)
            : Math.round(distKm * 1000);

        const placeName =
          props.name ||
          props.address_line1 ||
          (nearbyType === "janaushadhi"
            ? "Pradhan Mantri Jan Aushadhi Kendra"
            : nearbyType === "hospital"
            ? "Nearby Hospital"
            : nearbyType === "clinic"
            ? "Medical Clinic"
            : nearbyType === "doctor"
            ? "Doctor / Physician"
            : "Pharmacy / Medical Store");

        const formattedAddress =
          props.formatted ||
          (props.address_line2
            ? `${props.address_line1 ? props.address_line1 + ", " : ""}${props.address_line2}`
            : props.city
            ? `${props.city}, ${props.state || ""}`
            : null);

        const phone =
          props.contact?.phone ||
          props.datasource?.raw?.phone ||
          null;

        const directionsUrl =
          typeof pLat === "number" && typeof pLng === "number"
            ? `https://www.google.com/maps/dir/?api=1&destination=${pLat.toFixed(6)},${pLng.toFixed(6)}`
            : searchMapUrl;

        const osmMapUrl =
          typeof pLat === "number" && typeof pLng === "number"
            ? `https://www.openstreetmap.org/?mlat=${pLat.toFixed(6)}&mlon=${pLng.toFixed(6)}#map=17/${pLat.toFixed(6)}/${pLng.toFixed(6)}`
            : searchMapUrl;

        return {
          id: props.place_id || `${pLat}_${pLng}`,
          name: placeName,
          address: formattedAddress,
          category: nearbyType,
          distance:
            distKm < 1
              ? `${distMeters} m away`
              : `${distKm.toFixed(1)} km away`,
          distanceKm: Number(distKm.toFixed(2)),
          distanceMeters: distMeters,
          coordinates: {
            lat: pLat,
            lng: pLng,
          },
          phone,
          mapsUrl: directionsUrl,
          osmMapUrl,
        };
      })
      // Sort results by distance, nearest first
      .sort((a, b) => a.distanceMeters - b.distanceMeters)
      .slice(0, 10);

    return NextResponse.json({
      configured: true,
      provider: "geoapify",
      type: nearbyType,
      results,
      searchMapUrl,
    });
  } catch (err) {
    console.error("[geoapify] Places fetch exception:", err);
    return NextResponse.json({
      configured: true,
      provider: "geoapify",
      results: [],
      error: "Network error while reaching Geoapify Places service.",
      searchMapUrl,
    });
  }
}
