/**
 * Automated security & isolation tests for ParaLAI API.
 *
 * What it tests:
 *   - UUID validation on IDs (400 on invalid)
 *   - Cross-user data isolation (User A cannot access User B's docs)
 *   - Rate limiting triggers 429 after limit exceeded
 *   - User-scoped lookups return 404 for other users' resources
 *
 * Usage: npx tsx scripts/run-security-tests.ts
 *
 * Requires a running dev/prod server on http://localhost:3000 and
 * valid NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY + NEXT_PUBLIC_SUPABASE_ANON_KEY
 * in environment. Creates two throwaway users and deletes them at the end.
 */

import { createClient } from "@supabase/supabase-js";
import { createServerClient, type CookieOptions } from "@supabase/ssr";

const BASE = process.env.TEST_BASE_URL || "http://localhost:3000";
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !serviceKey || !anonKey) {
  console.error("Missing required env vars (SUPABASE_URL / SERVICE_ROLE / ANON_KEY)");
  process.exit(1);
}

const admin = createClient(supabaseUrl, serviceKey);

const results: { name: string; pass: boolean; detail?: string }[] = [];
function record(name: string, pass: boolean, detail?: string) {
  results.push({ name, pass, detail });
  console.log(`  ${pass ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
}

type CookieEntry = { value: string; options?: CookieOptions };

interface TestUser {
  id: string;
  email: string;
  cookieHeader: string;
}

async function createTestUser(label: string): Promise<TestUser> {
  const email = `paralai-test-${label}-${Date.now()}@example.com`;
  const password = "Test-" + Math.random().toString(36).slice(2, 14);

  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (error || !data.user) throw new Error(`Failed to create test user: ${error?.message}`);

  // Use @supabase/ssr with a custom cookie jar so it writes cookies in the
  // exact format the Next.js app expects to read. Then we replay those cookies
  // as a Cookie header on subsequent fetch calls.
  const jar = new Map<string, CookieEntry>();
  const client = createServerClient(supabaseUrl, anonKey, {
    cookies: {
      getAll: () =>
        Array.from(jar.entries()).map(([name, entry]) => ({ name, value: entry.value })),
      setAll: (cookiesToSet) => {
        for (const { name, value, options } of cookiesToSet) {
          if (value === "" || (options && "maxAge" in options && options.maxAge === 0)) {
            jar.delete(name);
          } else {
            jar.set(name, { value, options });
          }
        }
      },
    },
  });

  // Bypass Turnstile in tests: admin-generated magic link → verifyOtp sets cookies without captcha.
  const { data: linkData, error: linkErr } = await admin.auth.admin.generateLink({
    type: "magiclink",
    email,
  });
  if (linkErr || !linkData.properties?.hashed_token) {
    throw new Error(`Failed to generate magic link: ${linkErr?.message}`);
  }
  const { error: verifyErr } = await client.auth.verifyOtp({
    token_hash: linkData.properties.hashed_token,
    type: "magiclink",
  });
  if (verifyErr) throw new Error(`Failed to verify OTP: ${verifyErr.message}`);

  // Force a getUser call to trigger any pending setAll writes
  await client.auth.getUser();

  if (jar.size === 0) {
    throw new Error("No auth cookies were set after sign-in — @supabase/ssr format may have changed");
  }

  const cookieHeader = Array.from(jar.entries())
    .map(([name, entry]) => `${name}=${entry.value}`)
    .join("; ");

  return { id: data.user.id, email, cookieHeader };
}

async function deleteTestUser(id: string) {
  await admin.auth.admin.deleteUser(id);
}

async function apiCall(
  method: string,
  path: string,
  user: TestUser | null,
  body?: unknown
) {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (user) headers["Cookie"] = user.cookieHeader;

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  let json: unknown = null;
  try {
    json = await res.json();
  } catch { /* non-JSON response */ }
  return { status: res.status, body: json };
}

async function main() {
  console.log(`\n=== ParaLAI Security Test Suite ===\nTarget: ${BASE}\n`);

  console.log("Creating two throwaway test users...");
  const userA = await createTestUser("a");
  const userB = await createTestUser("b");
  console.log(`  User A: ${userA.email} (${userA.id})`);
  console.log(`  User B: ${userB.email} (${userB.id})`);

  try {
    // --- Test 1: authenticated user can list their own documents ---
    console.log("\n[1] Authenticated list works");
    const listA = await apiCall("GET", "/api/documents", userA);
    record("User A can GET /api/documents", listA.status === 200, `status=${listA.status}`);

    // --- Test 2: UUID validation rejects bad IDs ---
    console.log("\n[2] UUID validation on IDs");
    const badAnalyse = await apiCall("POST", "/api/analyse", userA, { documentId: "not-a-uuid" });
    record(
      "POST /api/analyse with non-UUID → 400",
      badAnalyse.status === 400,
      `status=${badAnalyse.status}`
    );

    const badRename = await apiCall("POST", "/api/rename", userA, {
      documentId: "short",
      newName: "Test",
    });
    record(
      "POST /api/rename with non-UUID → 400",
      badRename.status === 400,
      `status=${badRename.status}`
    );

    const badDelete = await apiCall("POST", "/api/documents/delete", userA, {
      documentId: "12345",
    });
    record(
      "POST /api/documents/delete with non-UUID → 400",
      badDelete.status === 400,
      `status=${badDelete.status}`
    );

    // --- Test 3: non-existent UUID returns 404 (not 500) ---
    console.log("\n[3] Valid UUID for non-existent doc → 404");
    const missingDoc = await apiCall("POST", "/api/analyse", userA, {
      documentId: "00000000-0000-4000-8000-000000000000",
    });
    record(
      "POST /api/analyse with valid-but-missing UUID → 404",
      missingDoc.status === 404,
      `status=${missingDoc.status}`
    );

    // --- Test 4: cross-user isolation (requires User A to own a doc) ---
    // Create a doc directly via the DB (bypasses the extract route which needs file upload)
    console.log("\n[4] Cross-user data isolation");
    const docId = crypto.randomUUID();
    const { error: insertErr } = await admin.from("documents").insert({
      id: docId,
      user_id: userA.id,
      file_name: "test-cross-user.txt",
      original_text: "Test content owned by user A",
      current_text: "Test content owned by user A",
      document_type: "Test",
      parties: { party1: "", party2: "" },
      jurisdiction: "India",
      summary: "Test doc",
    });
    if (insertErr) {
      record("Setup: insert doc for user A", false, insertErr.message);
    } else {
      record("Setup: insert doc for user A", true);

      // User A can access
      const aAccess = await apiCall("POST", "/api/rename", userA, {
        documentId: docId,
        newName: "Renamed By A",
      });
      record("User A can rename own doc", aAccess.status === 200, `status=${aAccess.status}`);

      // User B cannot access
      const bAccess = await apiCall("POST", "/api/rename", userB, {
        documentId: docId,
        newName: "Stolen By B",
      });
      record(
        "User B gets 404 when renaming User A's doc",
        bAccess.status === 404,
        `status=${bAccess.status}`
      );

      const bDelete = await apiCall("POST", "/api/documents/delete", userB, {
        documentId: docId,
      });
      record(
        "User B gets 404 when deleting User A's doc",
        bDelete.status === 404,
        `status=${bDelete.status}`
      );

      // Clean up
      await admin.from("documents").delete().eq("id", docId);
    }

    // --- Test 5: account deletion confirmation email check (run BEFORE rate
    //     limit test which would exhaust the user's quota). Uses userB so a
    //     later successful delete test does not interfere. ---
    console.log("\n[5] Account delete — wrong confirmation email → 400");
    const badDeleteAccount = await apiCall("POST", "/api/account/delete", userB, {
      confirmEmail: "wrong@example.com",
    });
    record(
      "Wrong confirmation email → 400",
      badDeleteAccount.status === 400,
      `status=${badDeleteAccount.status}`
    );

    // --- Test 6: rate limiting triggers 429 (runs last because it exhausts quota) ---
    // Fires in parallel so all requests land in the same minute bucket — sequential
    // bursts can straddle a minute boundary and split the count across two windows,
    // causing a false negative even though the limiter is working correctly.
    console.log("\n[6] Rate limiting (general = 60/min; fire 80 parallel requests to /api/documents)");

    // Wait until we're at least 3 seconds into the current minute so a fast
    // burst of ~80 requests is guaranteed to finish before the next minute rolls.
    const msIntoMinute = Date.now() % 60_000;
    if (msIntoMinute > 50_000) {
      const waitMs = 60_000 - msIntoMinute + 500;
      console.log(`  (waiting ${waitMs}ms for fresh minute bucket)`);
      await new Promise((resolve) => setTimeout(resolve, waitMs));
    }

    const burst = await Promise.all(
      Array.from({ length: 80 }, () => apiCall("GET", "/api/documents", userA))
    );
    const count429 = burst.filter((r) => r.status === 429).length;
    const count200 = burst.filter((r) => r.status === 200).length;
    record(
      "Rate limit enforced (60/min general)",
      count429 > 0 && count200 <= 60,
      `200s=${count200}, 429s=${count429}`
    );
  } finally {
    console.log("\nCleaning up test users...");
    try { await deleteTestUser(userA.id); } catch { /* already deleted */ }
    try { await deleteTestUser(userB.id); } catch { /* already deleted */ }
  }

  // --- Summary ---
  const passed = results.filter((r) => r.pass).length;
  const total = results.length;
  console.log(`\n=== Results: ${passed}/${total} passed ===`);
  if (passed !== total) {
    console.log("\nFailures:");
    results.filter((r) => !r.pass).forEach((r) => console.log(`  - ${r.name}${r.detail ? ` (${r.detail})` : ""}`));
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("Test suite crashed:", err);
  process.exit(2);
});
