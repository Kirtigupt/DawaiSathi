import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";

const ROOT = path.resolve(process.cwd());

function testPaymentRemoval() {
  console.log("1. Testing complete payment system removal...");
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
  assert.equal(pkg.dependencies.razorpay, undefined, "razorpay dependency must be removed");

  const removedPaths = [
    "app/api/payment",
    "app/api/payment/create-order/route.ts",
    "app/api/payment/verify/route.ts",
    "components/PaywallModal.tsx",
    "supabase/payments-schema-update.sql",
    "supabase/security-fix-plan-escalation.sql",
  ];
  for (const rel of removedPaths) {
    assert.equal(fs.existsSync(path.join(ROOT, rel)), false, `${rel} should not exist`);
  }

  const freshSchema = fs.readFileSync(path.join(ROOT, "supabase/fresh-schema.sql"), "utf8");
  assert.equal(/create table if not exists public\.payments/i.test(freshSchema), false);
  assert.equal(/subscription_end/i.test(freshSchema), false);

  const nextConfig = fs.readFileSync(path.join(ROOT, "next.config.mjs"), "utf8");
  assert.equal(/razorpay/i.test(nextConfig), false);
  console.log("   ✓ Payment system completely removed");
}

function testJanaushadhiDataset() {
  console.log("2. Testing Jan Aushadhi dataset...");
  const raw = fs.readFileSync(path.join(ROOT, "data/janaushadhi-products.json"), "utf8");
  const products = JSON.parse(raw);
  assert.ok(Array.isArray(products), "Dataset must be an array");
  assert.equal(products.length, 2439, "Expected 2439 Jan Aushadhi products");
  const sample = products[0];
  assert.ok(sample.generic_name && typeof sample.mrp === "number", "Product fields valid");
  console.log("   ✓ Dataset integrity verified (2439 products)");
}

async function waitForServer(url, timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`Server did not become ready at ${url} within ${timeoutMs}ms`);
}

async function testLiveServer() {
  console.log("3. Starting Next.js production server for live integration tests...");
  const port = 3456;
  const baseUrl = `http://127.0.0.1:${port}`;
  const nextBin = path.join(ROOT, "node_modules", "next", "dist", "bin", "next");

  const proc = spawn(process.execPath, [nextBin, "start", "-p", String(port), "-H", "127.0.0.1"], {
    cwd: ROOT,
    stdio: ["ignore", "pipe", "pipe"],
  });

  let stderr = "";
  proc.stderr.on("data", (d) => {
    stderr += d.toString();
  });

  try {
    await waitForServer(`${baseUrl}/api/health`);

    // Health endpoint
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const health = await healthRes.json();
    assert.equal(health.status, "ok");
    assert.equal(health.freeAccess, true);
    assert.equal(health.paymentsEnabled, undefined);
    assert.equal(health.capabilities.janaushadhiProducts, 2439);
    console.log("   ✓ GET /api/health");

    // Pages
    for (const route of ["/", "/history", "/pharmacist", "/privacy", "/terms", "/disclaimer"]) {
      const res = await fetch(`${baseUrl}${route}`, { redirect: "manual" });
      assert.equal(res.status, 200, `Expected 200 for ${route}, got ${res.status}`);
      const html = await res.text();
      assert.ok(html.includes("DawaiSathi"), `${route} should render DawaiSathi`);
      assert.equal(/razorpay|₹50|₹20|₹99/i.test(html), false, `${route} must not mention Razorpay or paid pricing`);
    }
    console.log("   ✓ All pages return 200 without redirects or Razorpay/pricing references");

    // Jan Aushadhi API
    const janRes = await fetch(`${baseUrl}/api/janaushadhi?q=Paracetamol&limit=5`);
    assert.equal(janRes.status, 200);
    const janData = await janRes.json();
    assert.equal(janData.totalProducts, 2439);
    assert.ok(janData.results.length > 0 && janData.results.length <= 5);
    assert.ok(
      janData.results.some((r) => r.generic_name.toLowerCase().includes("paracetamol")),
      "Should match Paracetamol products"
    );

    const janEmptyRes = await fetch(`${baseUrl}/api/janaushadhi?q=&limit=8`);
    assert.equal(janEmptyRes.status, 200);
    const janEmpty = await janEmptyRes.json();
    assert.equal(janEmpty.results.length, 8);
    console.log("   ✓ GET /api/janaushadhi");

    // Nearby API (including lat/lng = 0 edge case)
    const nearbyZeroRes = await fetch(`${baseUrl}/api/nearby`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lat: 0, lng: 0, type: "pharmacy" }),
    });
    assert.equal(nearbyZeroRes.status, 200);
    const nearbyZero = await nearbyZeroRes.json();
    assert.ok(nearbyZero.mapsSearchUrl.includes("google.com/maps/search"));

    const nearbyValidRes = await fetch(`${baseUrl}/api/nearby`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lat: 12.9716, lng: 77.5946, type: "janaushadhi" }),
    });
    assert.equal(nearbyValidRes.status, 200);
    const nearbyValid = await nearbyValidRes.json();
    assert.ok(nearbyValid.mapsSearchUrl.includes("Jan%20Aushadhi%20Kendra"));

    const nearbyBadRes = await fetch(`${baseUrl}/api/nearby`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lat: "bad", lng: 77, type: "invalid" }),
    });
    assert.equal(nearbyBadRes.status, 400);
    console.log("   ✓ POST /api/nearby");

    // User profile & History & Pharmacist routes
    const profileRes = await fetch(`${baseUrl}/api/user/profile`);
    assert.equal(profileRes.status, 200);
    const profileData = await profileRes.json();
    assert.equal(profileData.user, null);

    const historyRes = await fetch(`${baseUrl}/api/history`);
    assert.equal(historyRes.status, 401);

    const pharmReqRes = await fetch(`${baseUrl}/api/pharmacist/request`);
    assert.ok([200, 401].includes(pharmReqRes.status));
    const pharmAvailRes = await fetch(`${baseUrl}/api/pharmacist/request?check=availability`);
    assert.equal(pharmAvailRes.status, 200);
    const pharmAvail = await pharmAvailRes.json();
    assert.equal(typeof pharmAvail.configured, "boolean");
    assert.equal(typeof pharmAvail.pharmacistAvailable, "boolean");
    console.log("   ✓ User profile, history, and pharmacist routes behave cleanly");

    // Removed payment routes must 404
    const payOrderRes = await fetch(`${baseUrl}/api/payment/create-order`, { method: "POST" });
    assert.equal(payOrderRes.status, 404);
    const payVerifyRes = await fetch(`${baseUrl}/api/payment/verify`, { method: "POST" });
    assert.equal(payVerifyRes.status, 404);
    console.log("   ✓ Payment endpoints return 404");

    // Explain / Chat / Prescription validation (must return 400 or 503, never 500)
    const explainRes = await fetch(`${baseUrl}/api/explain`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ medicine_name: "", language: "hindi" }),
    });
    assert.ok([400, 503].includes(explainRes.status), `Unexpected explain status: ${explainRes.status}`);

    const chatRes = await fetch(`${baseUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: [], language: "hindi" }),
    });
    assert.ok([400, 503].includes(chatRes.status), `Unexpected chat status: ${chatRes.status}`);

    const prescRes = await fetch(`${baseUrl}/api/prescription/explain-all`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ medicines: [], language: "hindi" }),
    });
    assert.ok([400, 503].includes(prescRes.status), `Unexpected prescription status: ${prescRes.status}`);
    console.log("   ✓ Explain, Chat, and Prescription validation checks passed");
  } finally {
    proc.kill("SIGTERM");
    if (stderr.trim()) {
      console.log("   Server stderr:", stderr.trim());
    }
  }
}

async function main() {
  testPaymentRemoval();
  testJanaushadhiDataset();
  await testLiveServer();
  console.log("\nALL TESTS PASSED!");
}

main().catch((err) => {
  console.error("\nTEST FAILURE:", err);
  process.exit(1);
});
