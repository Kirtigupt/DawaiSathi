import assert from "node:assert/strict";

const BASE = "http://127.0.0.1:3000";

async function testUnauthenticatedAPIs() {
  console.log("--- Testing Unauthenticated Access to Protected Endpoints ---");

  const endpoints = [
    {
      name: "POST /api/explain",
      fn: () =>
        fetch(`${BASE}/api/explain`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ medicine_name: "Dolo 650", language: "hindi" }),
        }),
    },
    {
      name: "POST /api/chat",
      fn: () =>
        fetch(`${BASE}/api/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: [{ role: "user", content: "Can I take after food?" }],
            language: "hindi",
          }),
        }),
    },
    {
      name: "POST /api/prescription/extract",
      fn: () =>
        fetch(`${BASE}/api/prescription/extract`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ image_base64: "dGVzdA==" }),
        }),
    },
    {
      name: "POST /api/prescription/explain-all",
      fn: () =>
        fetch(`${BASE}/api/prescription/explain-all`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ medicines: ["Paracetamol"], language: "hindi" }),
        }),
    },
    {
      name: "GET /api/history",
      fn: () => fetch(`${BASE}/api/history`),
    },
    {
      name: "POST /api/nearby",
      fn: () =>
        fetch(`${BASE}/api/nearby`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ lat: 28.6139, lng: 77.209, type: "pharmacy" }),
        }),
    },
    {
      name: "GET /api/janaushadhi",
      fn: () => fetch(`${BASE}/api/janaushadhi?q=paracetamol`),
    },
    {
      name: "POST /api/pharmacist/request",
      fn: () =>
        fetch(`${BASE}/api/pharmacist/request`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ medicine_name: "Dolo 650" }),
        }),
    },
    {
      name: "GET /api/pharmacist/chat?requestId=123",
      fn: () => fetch(`${BASE}/api/pharmacist/chat?requestId=123`),
    },
  ];

  for (const ep of endpoints) {
    const res = await ep.fn();
    assert.equal(
      res.status,
      401,
      `${ep.name} should return 401 Unauthorized for unauthenticated requests, got ${res.status}`
    );
    const json = await res.json().catch(() => ({}));
    assert.ok(
      json.error && /auth|sign in|unauthorized/i.test(json.error),
      `${ep.name} should return authentication required error message, got: ${json.error}`
    );
    console.log(`✓ ${ep.name} correctly blocked with 401 (${json.error})`);
  }

  // Verify health check remains public
  const healthRes = await fetch(`${BASE}/api/health`);
  assert.equal(healthRes.status, 200, "/api/health must remain public");
  console.log("✓ /api/health accessible publicly with 200 OK");
}

async function run() {
  try {
    await testUnauthenticatedAPIs();
    console.log("\nALL AUTHENTICATION PROTECTION TESTS PASSED SUCCESSFULLY! ✓");
  } catch (err) {
    console.error("\nTEST FAILED:", err);
    process.exit(1);
  }
}

run();
