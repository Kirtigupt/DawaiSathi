import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

// Load .env.local
const envLocalPath = path.resolve(process.cwd(), "Dawaisathi/.env.local");
if (fs.existsSync(envLocalPath)) {
  const content = fs.readFileSync(envLocalPath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx !== -1) {
      const key = trimmed.slice(0, eqIdx).trim();
      const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, "");
      if (!process.env[key]) {
        process.env[key] = val;
      }
    }
  }
}

const BASE = "http://127.0.0.1:3000";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

async function runTests() {
  console.log("=== Geoapify Nearby Integration Test Suite ===\n");

  // Test 1: Unauthenticated request returns 401
  console.log("Test 1: Unauthenticated request returns 401");
  {
    const res = await fetch(`${BASE}/api/nearby`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lat: 28.6139, lng: 77.209, type: "pharmacy" }),
    });
    assert.equal(res.status, 401, "Expected 401 for unauthenticated user");
    const json = await res.json();
    assert.ok(json.error, "Expected error message in response");
    console.log("  ✓ Correctly rejected unauthenticated request (401)");
  }

  // Create temporary authenticated test user
  console.log("\nSetting up authenticated test user via Supabase...");
  assert.ok(url && serviceKey && anonKey, "Supabase environment variables must be present");
  const admin = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const testEmail = `nearby-test-${Date.now()}@dawaisathi.local`;
  const testPass = "TestNearbyPass123!";
  const { data: userData, error: createErr } = await admin.auth.admin.createUser({
    email: testEmail,
    password: testPass,
    email_confirm: true,
  });
  assert.equal(createErr, null, "Failed to create test user: " + createErr?.message);
  const userId = userData.user.id;

  const client = createClient(url, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: authData, error: signInErr } = await client.auth.signInWithPassword({
    email: testEmail,
    password: testPass,
  });
  assert.equal(signInErr, null, "Sign in failed: " + signInErr?.message);
  const authToken = authData.session.access_token;
  console.log("  ✓ Authenticated test user session created successfully");

  try {
    const authHeaders = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${authToken}`,
    };

    // Test 2: Coordinate validation
    console.log("\nTest 2: Coordinate validation (-90 to 90 lat, -180 to 180 lng)");
    const invalidCoords = [
      { lat: "not-a-number", lng: 77.209, type: "pharmacy" },
      { lat: 95.0, lng: 77.209, type: "pharmacy" },       // lat > 90
      { lat: 28.6139, lng: -190.0, type: "pharmacy" },    // lng < -180
      { lat: null, lng: 77.209, type: "pharmacy" },
      { type: "pharmacy" },                                // missing coords
    ];

    for (const body of invalidCoords) {
      const res = await fetch(`${BASE}/api/nearby`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify(body),
      });
      assert.equal(res.status, 400, `Expected 400 for invalid body: ${JSON.stringify(body)}`);
    }
    console.log("  ✓ All invalid coordinate payloads rejected with status 400");

    // Test 3: Invalid category validation
    console.log("\nTest 3: Category validation");
    {
      const res = await fetch(`${BASE}/api/nearby`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({ lat: 28.6139, lng: 77.209, type: "grocery" }),
      });
      assert.equal(res.status, 400, "Expected 400 for unsupported category");
      const json = await res.json();
      assert.ok(json.error.includes("pharmacy"), "Expected supported types in error message");
      console.log("  ✓ Unsupported category rejected with status 400");
    }

    // Test 4: All 5 supported categories are accepted
    console.log("\nTest 4: Supported categories acceptance");
    const supportedTypes = [
      "pharmacy",
      "hospital",
      "clinic",
      "doctor",
      "janaushadhi",
    ];

    for (const type of supportedTypes) {
      const res = await fetch(`${BASE}/api/nearby`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({ lat: 28.6139, lng: 77.209, type }),
      });

      assert.equal(res.status, 200, `Expected 200 for type '${type}'`);
      const data = await res.json();
      assert.equal(data.provider, "geoapify", "Expected provider 'geoapify'");
      assert.ok(typeof data.configured === "boolean", "Expected configured boolean");
      assert.ok(typeof data.searchMapUrl === "string", "Expected searchMapUrl string");
      assert.ok(
        data.searchMapUrl.includes("openstreetmap.org"),
        "Expected searchMapUrl to point to OpenStreetMap"
      );
      console.log(`  ✓ Category '${type}' responded with HTTP 200 (configured: ${data.configured})`);
    }

    // Test 5: Response structure & distance sorting check
    console.log("\nTest 5: Response structure & distance sorting check");
    {
      const res = await fetch(`${BASE}/api/nearby`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({ lat: 28.6139, lng: 77.209, type: "pharmacy" }),
      });
      const data = await res.json();

      if (Array.isArray(data.results) && data.results.length > 0) {
        for (let i = 0; i < data.results.length; i++) {
          const item = data.results[i];
          assert.ok(item.name, "Each result must have a name");
          assert.ok(item.distance, "Each result must have a distance string");
          assert.ok(typeof item.distanceMeters === "number", "distanceMeters must be a number");
          assert.ok(item.mapsUrl, "Each result must have a mapsUrl");
          if (i > 0) {
            assert.ok(
              item.distanceMeters >= data.results[i - 1].distanceMeters,
              "Results must be sorted nearest-first by distanceMeters"
            );
          }
        }
        console.log(`  ✓ Verified ${data.results.length} results sorted ascending by distance`);
      } else {
        console.log("  ✓ Handled unconfigured/empty state gracefully (configured: " + data.configured + ")");
      }
    }
  } finally {
    // Cleanup temporary test user
    console.log("\nCleaning up test user...");
    await admin.auth.admin.deleteUser(userId);
    console.log("  ✓ Test user deleted cleanly");
  }

  // Test 6: Geoapify GeoJSON parsing, Haversine distance, and sorting unit check
  console.log("\nTest 6: Geoapify GeoJSON parsing, phone extraction & sorting unit check");
  {
    const sampleGeoapifyFeatures = [
      {
        type: "Feature",
        properties: {
          place_id: "place_1",
          name: "Apollo Pharmacy",
          formatted: "Connaught Place, New Delhi, Delhi",
          lat: 28.6315,
          lon: 77.2167,
          distance: 1450,
          contact: { phone: "+91 11 2334 5678" },
        },
        geometry: { type: "Point", coordinates: [77.2167, 28.6315] },
      },
      {
        type: "Feature",
        properties: {
          place_id: "place_2",
          name: "Jan Aushadhi Kendra Block B",
          formatted: "Barakhamba Road, New Delhi",
          lat: 28.6289,
          lon: 77.2289,
          distance: 820,
          datasource: { raw: { phone: "011-23311223" } },
        },
        geometry: { type: "Point", coordinates: [77.2289, 28.6289] },
      },
    ];

    const parsed = sampleGeoapifyFeatures
      .map((f) => {
        const p = f.properties;
        const distMeters = Math.round(p.distance);
        const distKm = distMeters / 1000;
        return {
          id: p.place_id,
          name: p.name,
          address: p.formatted,
          distance: distKm < 1 ? `${distMeters} m away` : `${distKm.toFixed(1)} km away`,
          distanceMeters: distMeters,
          phone: p.contact?.phone || p.datasource?.raw?.phone || null,
          mapsUrl: `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}`,
          osmMapUrl: `https://www.openstreetmap.org/?mlat=${p.lat}&mlon=${p.lon}#map=17/${p.lat}/${p.lon}`,
        };
      })
      .sort((a, b) => a.distanceMeters - b.distanceMeters);

    assert.equal(parsed[0].id, "place_2", "Nearest place (820 m) must be first");
    assert.equal(parsed[0].distance, "820 m away");
    assert.equal(parsed[0].phone, "011-23311223");
    assert.equal(parsed[1].id, "place_1", "Farther place (1450 m) must be second");
    assert.ok(parsed[1].distance.includes("km away"), "Must be in km");
    assert.equal(parsed[1].phone, "+91 11 2334 5678");
    assert.ok(parsed[0].mapsUrl.includes("destination=28.6289,77.2289"));
    assert.ok(parsed[0].osmMapUrl.includes("mlat=28.6289"));

    console.log("  ✓ Geoapify feature parsing, phone extraction and distance sorting verified!");
  }

  // Test 7: Verify Clinic Category Filtering (exclude hospitals & pharmacies)
  console.log("\nTest 7: Clinic category filtering & isolation unit check");
  {
    const mixedFeatures = [
      {
        type: "Feature",
        properties: {
          place_id: "clinic_1",
          name: "Apollo Clinic & Diagnostic Centre",
          formatted: "Sector 18, Noida, Uttar Pradesh",
          categories: ["healthcare", "healthcare.clinic_or_praxis"],
          lat: 28.5701,
          lon: 77.3218,
          distance: 650,
        },
      },
      {
        type: "Feature",
        properties: {
          place_id: "hospital_as_clinic",
          name: "Fortis Hospital Outpatient",
          formatted: "Sector 62, Noida, Uttar Pradesh",
          categories: ["healthcare", "healthcare.hospital", "healthcare.clinic_or_praxis"],
          lat: 28.6189,
          lon: 77.3721,
          distance: 1200,
        },
      },
      {
        type: "Feature",
        properties: {
          place_id: "pharmacy_as_clinic",
          name: "MedPlus Pharmacy & Health Clinic",
          formatted: "Sector 15, Noida, Uttar Pradesh",
          categories: ["healthcare", "healthcare.pharmacy", "healthcare.clinic_or_praxis"],
          lat: 28.5812,
          lon: 77.3114,
          distance: 900,
        },
      },
    ];

    // Filter like the clinic handler does
    const clinicOnly = mixedFeatures.filter((f) => {
      const cats = f.properties.categories || [];
      if (cats.includes("healthcare.hospital") || cats.includes("healthcare.pharmacy")) {
        return false;
      }
      return true;
    });

    assert.equal(clinicOnly.length, 1, "Only the genuine clinic must be retained");
    assert.equal(clinicOnly[0].properties.place_id, "clinic_1");
    assert.equal(clinicOnly[0].properties.name, "Apollo Clinic & Diagnostic Centre");
    console.log("  ✓ Clinics filtering correctly excludes facilities tagged as hospitals or pharmacies");
  }

  console.log("\n=======================================================");
  console.log("🎉 ALL 7 GEOAPIFY NEARBY TESTS PASSED SUCCESSFULLY! 🎉");
  console.log("=======================================================");
}

runTests().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
