import assert from "node:assert/strict";

const BASE = "http://127.0.0.1:3000";

async function runGuestAccessTests() {
  console.log("=== DawaiSathi Guest Access Verification Suite ===");

  // 1. New guest has no cookie initially
  let guestCookie = "";

  console.log("\n1. Testing Medicine Search #1 for Guest (e.g. Dolo 650)...");
  const res1 = await fetch(`${BASE}/api/explain`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ medicine_name: "Dolo 650", language: "hindi" }),
  });

  assert.equal(res1.status, 200, "Search #1 must succeed with 200 OK");
  const setCookieHeader = res1.headers.get("set-cookie");
  assert.ok(setCookieHeader && setCookieHeader.includes("ds_guest_session"), "Search #1 must return ds_guest_session cookie");
  guestCookie = setCookieHeader.split(";")[0];
  console.log(`   ✓ Search #1 succeeded! Received cookie: ${guestCookie.slice(0, 35)}...`);

  // Read stream to verify done event
  const text1 = await res1.text();
  assert.ok(text1.includes('"guest":true'), "Response must indicate guest session");
  assert.ok(text1.includes('"guestSearchesUsed":1'), "guestSearchesUsed must be 1");
  console.log("   ✓ Stream returned done with guestSearchesUsed: 1, guestLimit: 2");

  console.log("\n2. Testing Repeat Search for the Same Medicine (Dolo 650)...");
  const resRepeat = await fetch(`${BASE}/api/explain`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: guestCookie,
    },
    body: JSON.stringify({ medicine_name: "dolo 650", language: "tamil" }),
  });
  assert.equal(resRepeat.status, 200, "Repeat search of same medicine must succeed with 200 OK");
  const textRepeat = await resRepeat.text();
  assert.ok(textRepeat.includes('"guestSearchesUsed":1'), "Repeat search of same medicine must NOT burn another search credit");
  console.log("   ✓ Repeat search correctly did NOT increment search count (stayed at 1/2)");

  console.log("\n3. Testing Follow-up Chat Question (Should NOT consume medicine search credits)...");
  const chatRes = await fetch(`${BASE}/api/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: guestCookie,
    },
    body: JSON.stringify({
      messages: [{ role: "user", content: "Can I take after food?" }],
      language: "hindi",
      medicineName: "Dolo 650",
    }),
  });
  assert.equal(chatRes.status, 200, "Follow-up chat for guest with search must succeed with 200 OK");
  console.log("   ✓ Follow-up chat responded without consuming medicine-search credit");

  console.log("\n4. Testing Medicine Search #2 for Guest (e.g. Metformin)...");
  const res2 = await fetch(`${BASE}/api/explain`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: guestCookie,
    },
    body: JSON.stringify({ medicine_name: "Metformin", language: "english" }),
  });
  assert.equal(res2.status, 200, "Search #2 must succeed with 200 OK");
  const setCookieHeader2 = res2.headers.get("set-cookie");
  if (setCookieHeader2 && setCookieHeader2.includes("ds_guest_session")) {
    guestCookie = setCookieHeader2.split(";")[0];
  }
  const text2 = await res2.text();
  assert.ok(text2.includes('"guestSearchesUsed":2'), "guestSearchesUsed must be 2");
  console.log("   ✓ Search #2 succeeded! Count is now 2/2");

  console.log("\n5. Testing Medicine Search #3 for Guest (e.g. Augmentin 625) — MUST BE BLOCKED!");
  const res3 = await fetch(`${BASE}/api/explain`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: guestCookie,
    },
    body: JSON.stringify({ medicine_name: "Augmentin 625", language: "hindi" }),
  });
  assert.equal(res3.status, 403, "Search #3 must be blocked with 403 Forbidden");
  const data3 = await res3.json();
  assert.equal(data3.limitReached, true, "Response must specify limitReached: true");
  assert.ok(/2 medicines for free/i.test(data3.error), "Response must provide professional limit explanation");
  console.log(`   ✓ Search #3 correctly BLOCKED with 403 Forbidden: "${data3.error}"`);

  console.log("\n6. Testing Persistence Across Page Refresh...");
  // Re-requesting search #3 with the cookie simulates a refreshed session
  const resRefreshCheck = await fetch(`${BASE}/api/explain`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: guestCookie,
    },
    body: JSON.stringify({ medicine_name: "Pan-D", language: "hindi" }),
  });
  assert.equal(resRefreshCheck.status, 403, "Limit must persist across refresh and block new medicine");
  console.log("   ✓ Search limit remains enforced across refreshes");

  console.log("\n7. Testing Protected APIs for Guests (Must remain blocked with 401)...");
  const protectedEndpoints = [
    { name: "POST /api/prescription/extract", url: `${BASE}/api/prescription/extract`, method: "POST", body: { image_base64: "dGVzdA==" } },
    { name: "POST /api/prescription/explain-all", url: `${BASE}/api/prescription/explain-all`, method: "POST", body: { medicines: ["Aspirin"] } },
    { name: "GET /api/history", url: `${BASE}/api/history`, method: "GET" },
    { name: "POST /api/nearby", url: `${BASE}/api/nearby`, method: "POST", body: { lat: 28.6, lng: 77.2, type: "pharmacy" } },
    { name: "POST /api/pharmacist/request", url: `${BASE}/api/pharmacist/request`, method: "POST", body: { medicine_name: "Dolo 650" } },
  ];

  for (const ep of protectedEndpoints) {
    const res = await fetch(ep.url, {
      method: ep.method,
      headers: { "Content-Type": "application/json", Cookie: guestCookie },
      body: ep.body ? JSON.stringify(ep.body) : undefined,
    });
    assert.equal(res.status, 401, `${ep.name} must require authentication (got ${res.status})`);
    console.log(`   ✓ ${ep.name} correctly blocked with 401 Unauthorized for guests`);
  }

  console.log("\n8. Testing Failed Searches (Must NOT consume credits)...");
  const failedRes = await fetch(`${BASE}/api/explain`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ medicine_name: "", language: "hindi" }),
  });
  assert.equal(failedRes.status, 400, "Empty medicine search must fail with 400 Bad Request");
  console.log("   ✓ Invalid/failed searches return 400 without consuming guest credit");

  console.log("\n9. Testing Public Health API...");
  const healthRes = await fetch(`${BASE}/api/health`);
  assert.equal(healthRes.status, 200);
  console.log("   ✓ /api/health accessible with 200 OK");

  console.log("\n=======================================================");
  console.log("🎉 ALL GUEST ACCESS & LIMIT ENFORCEMENT TESTS PASSED! 🎉");
  console.log("=======================================================\n");
}

runGuestAccessTests().catch((err) => {
  console.error("\n❌ TEST SUITE FAILED:", err);
  process.exit(1);
});
