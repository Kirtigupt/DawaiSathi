import assert from "node:assert/strict";

const BASE = "http://127.0.0.1:3000";

function parseSSEEvents(rawText) {
  const events = [];
  for (const line of rawText.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed.startsWith("data: ")) continue;
    try {
      events.push(JSON.parse(trimmed.slice(6)));
    } catch {
      // ignore malformed
    }
  }
  return events;
}

async function waitForHealth() {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`${BASE}/api/health`);
      if (res.ok) return await res.json();
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error("Server did not respond on /api/health");
}

async function run() {
  console.log("1. Checking /api/health...");
  const health = await waitForHealth();
  console.log("   Health:", JSON.stringify(health));
  assert.equal(health.status, "ok");
  assert.equal(health.capabilities.aiExplain, true, "aiExplain must be true");
  assert.equal(health.capabilities.aiChat, true, "aiChat must be true");

  console.log("2. Testing POST /api/explain (Dolo 650 -> hindi)...");
  const explainRes = await fetch(`${BASE}/api/explain`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ medicine_name: "Dolo 650", language: "hindi" }),
  });
  assert.equal(explainRes.status, 200, `Explain status ${explainRes.status}`);
  const explainRaw = await explainRes.text();
  const explainEvents = parseSSEEvents(explainRaw);
  const errorEv = explainEvents.find((e) => e.type === "error");
  assert.equal(errorEv, undefined, `Explain returned error: ${JSON.stringify(errorEv)}`);

  const medEv = explainEvents.find((e) => e.type === "medicine_name");
  const genericEv = explainEvents.find((e) => e.type === "generic_name");
  const janaEv = explainEvents.find((e) => e.type === "janaushadhi_match");
  const textEvs = explainEvents.filter((e) => e.type === "text");
  const doneEv = explainEvents.find((e) => e.type === "done");

  assert.ok(medEv && medEv.medicine_name === "Dolo 650");
  assert.ok(textEvs.length > 0, "Expected streamed text");
  const fullExplainText = textEvs.map((e) => e.text).join("");
  assert.ok(fullExplainText.length > 40, "Explanation too short");
  assert.equal(fullExplainText.includes("GENERIC:"), false, "GENERIC line leaked");
  assert.ok(doneEv, "Expected done event");
  console.log(
    `   ✓ Explain OK | generic=${genericEv?.generic_name ?? "none"} | janaushadhi=${janaEv?.product?.generic_name ?? "none"} (₹${janaEv?.product?.mrp ?? "-"}) | chars=${fullExplainText.length}`
  );

  console.log("3. Testing POST /api/chat (follow-up question in hindi)...");
  const chatRes = await fetch(`${BASE}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      language: "hindi",
      medicineName: "Dolo 650",
      messages: [
        { role: "assistant", content: fullExplainText },
        { role: "user", content: "Kya main ise khane ke baad le sakta hoon?" },
      ],
    }),
  });
  assert.equal(chatRes.status, 200, `Chat status ${chatRes.status}`);
  const chatRaw = await chatRes.text();
  const chatEvents = parseSSEEvents(chatRaw);
  const chatErr = chatEvents.find((e) => e.type === "error");
  assert.equal(chatErr, undefined, `Chat returned error: ${JSON.stringify(chatErr)}`);
  const chatText = chatEvents
    .filter((e) => e.type === "text")
    .map((e) => e.text)
    .join("");
  assert.ok(chatText.length > 20, "Chat response too short");
  assert.ok(chatEvents.some((e) => e.type === "done"), "Expected chat done event");
  console.log(`   ✓ Chat OK (Gemini fallback active) | chars=${chatText.length}`);

  console.log("4. Testing POST /api/prescription/explain-all...");
  const prescExplainRes = await fetch(`${BASE}/api/prescription/explain-all`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      medicines: ["Paracetamol", "Azithromycin"],
      language: "english",
    }),
  });
  assert.equal(prescExplainRes.status, 200, `Explain-all status ${prescExplainRes.status}`);
  const prescRaw = await prescExplainRes.text();
  const prescEvents = parseSSEEvents(prescRaw);
  const results = prescEvents.filter((e) => e.type === "result");
  assert.equal(results.length, 2, `Expected 2 results, got ${results.length}`);
  for (const r of results) {
    assert.ok(r.explanation.length > 30, `Empty explanation for ${r.medicine}`);
    assert.equal(r.explanation.includes("GENERIC:"), false, `GENERIC leaked in ${r.medicine}`);
  }
  assert.ok(prescEvents.some((e) => e.type === "done"), "Expected prescription done event");
  console.log(
    `   ✓ Prescription explain-all OK | ${results
      .map((r) => `${r.medicine} (generic: ${r.generic_name ?? "-"})`)
      .join(", ")}`
  );

  console.log("5. Testing POST /api/prescription/extract (Gemini Vision)...");
  // Minimal valid 1x1 transparent PNG
  const tinyPngBase64 =
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";
  const extractRes = await fetch(`${BASE}/api/prescription/extract`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      image_base64: tinyPngBase64,
      image_media_type: "image/png",
    }),
  });
  assert.equal(extractRes.status, 200, `Extract status ${extractRes.status}`);
  const extractData = await extractRes.json();
  assert.ok(Array.isArray(extractData.medicines), "medicines must be an array");
  assert.equal(typeof extractData.handwritten, "boolean");
  console.log(
    `   ✓ Prescription extract OK | handwritten=${extractData.handwritten} | medicines=${JSON.stringify(extractData.medicines)}`
  );

  console.log("\nALL LIVE GEMINI TESTS PASSED!");
}

run().catch((err) => {
  console.error("\nGEMINI TEST FAILURE:", err);
  process.exit(1);
});
