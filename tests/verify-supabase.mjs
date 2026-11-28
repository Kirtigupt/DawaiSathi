import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const BASE = "http://127.0.0.1:3000";

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  const out = {};
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    out[trimmed.slice(0, eq).trim()] = trimmed.slice(eq + 1).trim();
  }
  return out;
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
  const env = loadEnvLocal();
  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;
  assert.ok(url && anonKey && serviceKey, "Supabase env vars missing in .env.local");

  const health = await waitForHealth();
  assert.equal(health.capabilities.supabaseAuth, true);
  assert.equal(health.capabilities.supabaseAdmin, true);
  console.log("PASS [Health]: /api/health reports supabaseAuth=true, supabaseAdmin=true");

  const authRes = await fetch(`${url}/auth/v1/settings`, {
    headers: { apikey: anonKey },
  });
  assert.equal(authRes.status, 200);
  const authSettings = await authRes.json();
  console.log(`INFO [Google OAuth]: external.google=${Boolean(authSettings?.external?.google)}`);

  // 1 & 2. Table access (service_role + anon denial)
  const admin = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const anonOnly = createClient(url, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  for (const t of ["users", "explanations", "profiles", "callback_requests", "chats"]) {
    const { error: srvErr } = await admin.from(t).select("id").limit(1);
    assert.equal(srvErr, null, `service_role select on ${t} failed: ${srvErr?.message}`);

    const { error: anonErr } = await anonOnly.from(t).select("id").limit(1);
    assert.ok(anonErr, `anon select on ${t} should be denied`);
  }
  console.log("PASS [Tables & Grants]: All 5 tables accessible via service_role and blocked for anon");

  const ts = Date.now();
  const patientEmail = `patient_${ts}@dawaisathi.local`;
  const pharmEmail = `pharm_${ts}@dawaisathi.local`;
  const wrongPharmEmail = `pharm_ta_${ts}@dawaisathi.local`;
  const pass = `TestPass_${ts}!`;

  const [pRes, phRes, wPhRes] = await Promise.all([
    admin.auth.admin.createUser({
      email: patientEmail,
      password: pass,
      email_confirm: true,
      user_metadata: { full_name: "Test Patient" },
    }),
    admin.auth.admin.createUser({
      email: pharmEmail,
      password: pass,
      email_confirm: true,
      user_metadata: { full_name: "Dr. Test Pharmacist" },
    }),
    admin.auth.admin.createUser({
      email: wrongPharmEmail,
      password: pass,
      email_confirm: true,
      user_metadata: { full_name: "Dr. Tamil Only" },
    }),
  ]);
  assert.equal(pRes.error, null);
  assert.equal(phRes.error, null);
  assert.equal(wPhRes.error, null);

  const patientId = pRes.data.user.id;
  const pharmId = phRes.data.user.id;
  const wrongPharmId = wPhRes.data.user.id;

  let realtimeClient = null;
  try {
    // 4. Signup trigger
    const [{ data: uRow, error: uErr }, { data: profRow, error: profErr }] = await Promise.all([
      admin.from("users").select("id, explanation_count").eq("id", patientId).single(),
      admin.from("profiles").select("id, role, full_name, is_available").eq("id", patientId).single(),
    ]);
    assert.equal(uErr, null);
    assert.equal(profErr, null);
    assert.equal(uRow.explanation_count, 0);
    assert.equal(profRow.role, "patient");
    assert.equal(profRow.full_name, "Test Patient");
    assert.equal(profRow.is_available, false);
    console.log("PASS [Signup Trigger]: handle_new_user created users + profiles (role=patient)");

    // Promote test pharmacists via service_role
    const { error: prom1Err } = await admin
      .from("profiles")
      .update({ role: "pharmacist", languages: ["Hindi", "English"], is_available: true })
      .eq("id", pharmId);
    assert.equal(prom1Err, null);

    const { error: prom2Err } = await admin
      .from("profiles")
      .update({ role: "pharmacist", languages: ["Tamil"], is_available: true })
      .eq("id", wrongPharmId);
    assert.equal(prom2Err, null);

    const signIn = async (email) => {
      const c = createClient(url, anonKey, {
        auth: { autoRefreshToken: false, persistSession: false },
      });
      const { error } = await c.auth.signInWithPassword({ email, password: pass });
      assert.equal(error, null);
      return c;
    };

    const [patientClient, pharmClient, wrongPharmClient] = await Promise.all([
      signIn(patientEmail),
      signIn(pharmEmail),
      signIn(wrongPharmEmail),
    ]);

    // 5. Privilege escalation protections
    const { error: roleEscErr } = await patientClient
      .from("profiles")
      .update({ role: "pharmacist" })
      .eq("id", patientId);
    assert.ok(roleEscErr, "Patient must NOT escalate profiles.role");

    const { error: langEscErr } = await patientClient
      .from("profiles")
      .update({ languages: ["hindi"] })
      .eq("id", patientId);
    assert.ok(langEscErr, "Patient must NOT modify profiles.languages");

    const { error: availEscErr } = await patientClient
      .from("profiles")
      .update({ is_available: true })
      .eq("id", patientId);
    assert.ok(availEscErr, "Patient must NOT toggle pharmacist availability");

    const { error: countEscErr } = await patientClient
      .from("users")
      .update({ explanation_count: 999 })
      .eq("id", patientId);
    assert.ok(countEscErr, "Patient must NOT modify explanation_count");

    // Pharmacist CAN toggle their own availability
    const { error: availOkErr } = await pharmClient
      .from("profiles")
      .update({ is_available: false })
      .eq("id", pharmId);
    assert.equal(availOkErr, null, `Pharmacist should toggle own availability: ${availOkErr?.message}`);
    console.log("PASS [Privilege Protection]: Role/language/count escalation blocked; pharmacist availability toggle works");

    // 6. Explanation history
    const { data: expRow, error: expInsErr } = await patientClient
      .from("explanations")
      .insert({
        user_id: patientId,
        medicine_name: "Dolo 650",
        language: "hindi",
        explanation_text: "Test explanation",
      })
      .select("id")
      .single();
    assert.equal(expInsErr, null);

    // Other user cannot see patient's explanation
    const { data: otherExp } = await pharmClient.from("explanations").select("id").eq("id", expRow.id);
    assert.equal(otherExp.length, 0);

    const { data: expList } = await patientClient.from("explanations").select("id");
    assert.equal(expList.length, 1);

    const { error: expDelErr } = await patientClient.from("explanations").delete().eq("id", expRow.id);
    assert.equal(expDelErr, null);
    console.log("PASS [Cloud History]: explanations insert/select/RLS isolation/delete work");

    // 9. Setup Realtime subscription as pharmacist before creating/updating callback + chat
    realtimeClient = pharmClient;
    let receivedRequestInsert = false;
    let receivedChatInsert = false;

    const subStatus = await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error("Realtime subscribe timed out")), 10000);
      const ch = pharmClient
        .channel(`verify_rt_${ts}`)
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "callback_requests" },
          (payload) => {
            if (payload.new?.patient_id === patientId) receivedRequestInsert = true;
          }
        )
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "chats" },
          (payload) => {
            if (payload.new?.sender_id === patientId) receivedChatInsert = true;
          }
        )
        .subscribe((status) => {
          if (status === "SUBSCRIBED") {
            clearTimeout(timeout);
            resolve(status);
          } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
            clearTimeout(timeout);
            reject(new Error(`Realtime subscribe failed: ${status}`));
          }
        });
    });
    assert.equal(subStatus, "SUBSCRIBED");

    // 7. Callback requests
    const { error: fakeReqErr } = await patientClient.from("callback_requests").insert({
      patient_id: patientId,
      medicine_name: "Dolo 650",
      language: "hindi",
      status: "accepted",
      pharmacist_id: pharmId,
    });
    assert.ok(fakeReqErr, "Patient must NOT insert pre-accepted request");

    const { data: cbReq, error: cbInsErr } = await patientClient
      .from("callback_requests")
      .insert({
        patient_id: patientId,
        patient_phone: "+919876543210",
        medicine_name: "Dolo 650",
        language: "hindi",
        explanation: "Fever medicine",
      })
      .select("id, status")
      .single();
    assert.equal(cbInsErr, null);
    assert.equal(cbReq.status, "pending");

    // Wrong-language pharmacist cannot view or accept
    const { data: wrongVisible } = await wrongPharmClient
      .from("callback_requests")
      .select("id")
      .eq("id", cbReq.id);
    assert.equal(wrongVisible.length, 0);

    const { data: wrongUpdated } = await wrongPharmClient
      .from("callback_requests")
      .update({ status: "accepted", pharmacist_id: wrongPharmId, accepted_at: new Date().toISOString() })
      .eq("id", cbReq.id)
      .select("id");
    assert.equal(wrongUpdated?.length ?? 0, 0);

    // Authorized Hindi/English pharmacist accepts
    const { data: accepted, error: accErr } = await pharmClient
      .from("callback_requests")
      .update({ status: "accepted", pharmacist_id: pharmId, accepted_at: new Date().toISOString() })
      .eq("id", cbReq.id)
      .select("id, status, pharmacist_id")
      .single();
    assert.equal(accErr, null, `Pharmacist accept failed: ${accErr?.message}`);
    assert.equal(accepted.status, "accepted");
    assert.equal(accepted.pharmacist_id, pharmId);

    // 8. Chat security + messaging
    const { error: spoofChatErr } = await patientClient.from("chats").insert({
      callback_request_id: cbReq.id,
      sender_id: patientId,
      sender_role: "pharmacist",
      message: "Spoofed pharmacist message",
    });
    assert.ok(spoofChatErr, "Patient must NOT spoof sender_role='pharmacist'");

    const { error: unauthorizedChatErr } = await wrongPharmClient.from("chats").insert({
      callback_request_id: cbReq.id,
      sender_id: wrongPharmId,
      sender_role: "pharmacist",
      message: "Unauthorized pharmacist",
    });
    assert.ok(unauthorizedChatErr, "Unassigned pharmacist must NOT send chat message");

    const { error: patChatErr } = await patientClient.from("chats").insert({
      callback_request_id: cbReq.id,
      sender_id: patientId,
      sender_role: "patient",
      message: "Can I take this after food?",
    });
    assert.equal(patChatErr, null);

    const { error: phChatErr } = await pharmClient.from("chats").insert({
      callback_request_id: cbReq.id,
      sender_id: pharmId,
      sender_role: "pharmacist",
      message: "Yes, take it after a meal.",
    });
    assert.equal(phChatErr, null);

    const { data: chatRows, error: chatReadErr } = await patientClient
      .from("chats")
      .select("sender_role, message")
      .eq("callback_request_id", cbReq.id)
      .order("created_at", { ascending: true });
    assert.equal(chatReadErr, null);
    assert.equal(chatRows.length, 2);

    // Complete request & verify terminal lock
    const { data: completed, error: compErr } = await pharmClient
      .from("callback_requests")
      .update({ status: "completed", called_at: new Date().toISOString() })
      .eq("id", cbReq.id)
      .select("id, status")
      .single();
    assert.equal(compErr, null);
    assert.equal(completed.status, "completed");

    const { data: reopenData, error: reopenErr } = await pharmClient
      .from("callback_requests")
      .update({ status: "accepted" })
      .eq("id", cbReq.id)
      .select("id");
    assert.ok(
      Boolean(reopenErr) || (reopenData?.length ?? 0) === 0,
      "Completed request must not reopen"
    );
    console.log("PASS [Callback Requests & Chat]: Authorization, transitions, and anti-spoofing verified");

    // Wait briefly for Realtime events
    for (let i = 0; i < 25 && (!receivedRequestInsert || !receivedChatInsert); i++) {
      await new Promise((r) => setTimeout(r, 400));
    }
    assert.ok(receivedRequestInsert, "Did not receive Realtime callback_requests INSERT event");
    assert.ok(receivedChatInsert, "Did not receive Realtime chats INSERT event");
    console.log("PASS [Realtime]: Subscribed & received live INSERT events for callback_requests and chats");
  } finally {
    if (realtimeClient) await realtimeClient.removeAllChannels();
    await admin.from("callback_requests").delete().eq("patient_id", patientId);
    await Promise.all([
      admin.auth.admin.deleteUser(patientId),
      admin.auth.admin.deleteUser(pharmId),
      admin.auth.admin.deleteUser(wrongPharmId),
    ]);
    console.log("PASS [Cleanup]: Removed temporary test users & rows");
  }

  console.log("\nALL 9 VERIFICATION CHECKS PASSED!");
}

run().catch((err) => {
  console.error("\nSUPABASE TEST FAILURE:", err);
  process.exit(1);
});
