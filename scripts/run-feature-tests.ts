/**
 * Feature tests for session changes:
 *   - Inline template generation (no fork to My Templates)
 *   - Optional variables (unfilled → blanks)
 *   - Clean editor output (no quality check / commentary)
 *   - Validation schema (inline + by-id)
 *   - Customize fork flow
 *   - Security: XSS in templateText, oversized text
 *
 * Usage: npx tsx scripts/run-feature-tests.ts
 * Requires running server + .env.local with Supabase + Anthropic keys.
 */

import { createClient } from "@supabase/supabase-js";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { Document as DocxDocument, Packer, Paragraph, TextRun } from "docx";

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

async function createTestUser(): Promise<TestUser> {
  const email = `paralai-feat-${Date.now()}@example.com`;
  const password = "Test-" + Math.random().toString(36).slice(2, 14);

  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (error || !data.user) throw new Error(`Failed to create test user: ${error?.message}`);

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
  await client.auth.getUser();

  const cookieHeader = Array.from(jar.entries())
    .map(([name, entry]) => `${name}=${entry.value}`)
    .join("; ");

  return { id: data.user.id, email, cookieHeader };
}

async function apiCall(
  method: string,
  path: string,
  user: TestUser,
  body?: unknown,
  rawResponse = false
) {
  const headers: Record<string, string> = { Cookie: user.cookieHeader };
  let bodyInit: BodyInit | undefined;
  if (body instanceof FormData) {
    bodyInit = body;
  } else if (body) {
    headers["Content-Type"] = "application/json";
    bodyInit = JSON.stringify(body);
  }

  const res = await fetch(`${BASE}${path}`, { method, headers, body: bodyInit });
  if (rawResponse) return { status: res.status, raw: res } as const;

  if (res.headers.get("content-type")?.includes("text/event-stream") && res.body) {
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let finalBody: Record<string, unknown> | null = null;
    let status = res.status;
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const parts = buffer.split("\n\n");
      buffer = parts.pop() ?? "";
      for (const part of parts) {
        const line = part.split("\n").find((l) => l.startsWith("data: "));
        if (!line) continue;
        try {
          const evt = JSON.parse(line.slice(6)) as {
            type: string;
            text?: string;
            document?: unknown;
            error?: string;
            status?: number;
          };
          if (evt.type === "done") finalBody = { document: evt.document };
          else if (evt.type === "error") {
            finalBody = { error: evt.error };
            if (typeof evt.status === "number") status = evt.status;
          }
        } catch { /* ignore malformed */ }
      }
    }
    return { status, body: (finalBody ?? {}) as Record<string, unknown> };
  }

  let json: unknown = null;
  try { json = await res.json(); } catch { /* ignore */ }
  return { status: res.status, body: json as Record<string, unknown> };
}

// Simple template text for testing
const TEST_TEMPLATE = `MUTUAL NON-DISCLOSURE AGREEMENT

This Agreement is made on {{date}} between {{party_1}} (First Party) and {{party_2}} (Second Party).

1. PURPOSE
The parties wish to explore a potential business relationship.

2. CONFIDENTIALITY
Each party shall keep confidential information strictly confidential for a period of {{term_years}} years.

3. GOVERNING LAW
This Agreement is governed by the laws of India.`;

async function buildTestTemplateDocx(): Promise<Buffer> {
  const doc = new DocxDocument({
    sections: [{
      children: [
        new Paragraph({ children: [new TextRun({ text: "AGREEMENT between {{PARTY_1}} and {{PARTY_2}} dated {{DATE}}.", bold: false })] }),
        new Paragraph({ children: [new TextRun({ text: "Governed by laws of India." })] }),
      ],
    }],
  });
  return await Packer.toBuffer(doc);
}

async function main() {
  console.log(`\n=== ParaLAI Feature Test Suite ===\nTarget: ${BASE}\n`);

  console.log("Creating throwaway test user...");
  const user = await createTestUser();
  console.log(`  ${user.email} (${user.id})\n`);

  const docIdsToClean: string[] = [];
  const templateIdsToClean: string[] = [];

  try {
    // ==========================================
    // A. INLINE TEMPLATE GENERATION (NO FORK)
    // ==========================================

    // F1: Path A inline — full variables
    console.log("[F1] Path A inline — full variables");
    const f1 = await apiCall("POST", "/api/generate", user, {
      generationPath: "A",
      templateText: TEST_TEMPLATE,
      templateCategory: "NDA",
      templateTitle: "Test Inline NDA",
      variables: {
        date: "15 April 2026",
        party_1: "Acme Technologies Pvt Ltd",
        party_2: "Beta Labs Pvt Ltd",
        term_years: "3",
      },
    });
    const f1Doc = f1.body?.document as { id?: string; documentType?: string; currentText?: string } | undefined;
    const f1DocId = f1Doc?.id || null;
    if (f1DocId) docIdsToClean.push(f1DocId);
    record(
      "Inline template generates document",
      f1.status === 200 && !!f1DocId && f1Doc?.documentType === "NDA",
      `status=${f1.status}, id=${f1DocId}, type=${f1Doc?.documentType}`
    );

    // F2: Path A inline — partial variables
    console.log("\n[F2] Path A inline — partial variables");
    const f2 = await apiCall("POST", "/api/generate", user, {
      generationPath: "A",
      templateText: TEST_TEMPLATE,
      templateCategory: "NDA",
      templateTitle: "Test Partial NDA",
      variables: {
        party_1: "Acme Technologies Pvt Ltd",
        // party_2, date, term_years left empty
      },
    });
    const f2Doc = f2.body?.document as { id?: string; currentText?: string } | undefined;
    if (f2Doc?.id) docIdsToClean.push(f2Doc.id);
    const f2HasBlanks = f2Doc?.currentText?.includes("_____________") || false;
    record(
      "Partial variables → blanks in output",
      f2.status === 200 && f2HasBlanks,
      `status=${f2.status}, hasBlanks=${f2HasBlanks}`
    );

    // F3: Path A inline — zero variables
    console.log("\n[F3] Path A inline — zero variables");
    const f3 = await apiCall("POST", "/api/generate", user, {
      generationPath: "A",
      templateText: TEST_TEMPLATE,
      templateCategory: "NDA",
      templateTitle: "Test Empty NDA",
      variables: {},
    });
    const f3Doc = f3.body?.document as { id?: string; currentText?: string } | undefined;
    if (f3Doc?.id) docIdsToClean.push(f3Doc.id);
    const f3HasBlanks = f3Doc?.currentText?.includes("_____________") || false;
    record(
      "Zero variables → all blanks",
      f3.status === 200 && f3HasBlanks,
      `status=${f3.status}, hasBlanks=${f3HasBlanks}`
    );

    // F4: No fork created — templates list should be empty
    console.log("\n[F4] No auto-fork to My Templates");
    const f4 = await apiCall("GET", "/api/templates-list", user);
    const f4Templates = (f4.body?.templates || []) as Array<{ title: string }>;
    const hasAutoFork = f4Templates.some((t) => t.title.includes("Test Inline") || t.title.includes("Test Partial") || t.title.includes("Test Empty"));
    record(
      "No built-in template forked to My Templates",
      f4.status === 200 && !hasAutoFork,
      `status=${f4.status}, templateCount=${f4Templates.length}, hasAutoFork=${hasAutoFork}`
    );

    // F5: Path A by ID still works (backward compat)
    console.log("\n[F5] Path A by templateId — backward compatible");
    const templateDocx = await buildTestTemplateDocx();
    const uploadForm = new FormData();
    uploadForm.append("file", new Blob([new Uint8Array(templateDocx)], { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" }), "compat-template.docx");
    uploadForm.append("title", "Compat Template");
    uploadForm.append("category", "NDA");
    uploadForm.append("jurisdiction", "India");
    const uploadRes = await apiCall("POST", "/api/templates-upload", user, uploadForm);
    const uploadedTemplateId = ((uploadRes.body?.template as { id?: string })?.id) || null;
    if (uploadedTemplateId) templateIdsToClean.push(uploadedTemplateId);

    if (uploadedTemplateId) {
      const f5 = await apiCall("POST", "/api/generate", user, {
        generationPath: "A",
        templateId: uploadedTemplateId,
        variables: { PARTY_1: "Acme", PARTY_2: "Beta", DATE: "2026-04-15" },
      });
      const f5DocId = (f5.body?.document as { id?: string })?.id || null;
      if (f5DocId) docIdsToClean.push(f5DocId);
      record(
        "Path A by templateId still works",
        f5.status === 200 && !!f5DocId,
        `status=${f5.status}, id=${f5DocId}`
      );
    } else {
      record("Path A by templateId still works", false, "template upload failed");
    }

    // ==========================================
    // B. CLEAN EDITOR OUTPUT
    // ==========================================

    // F6: No quality check in Path A output
    console.log("\n[F6] No quality check in generated output");
    const f6Text = (f1Doc?.currentText || "").toLowerCase();
    const hasQualityCheck = f6Text.includes("quality check") || f6Text.includes("no issues found") || f6Text.includes("issues found and correction");
    record(
      "No quality check commentary in document",
      !hasQualityCheck,
      `hasQualityCheck=${hasQualityCheck}`
    );

    // F7: No AI footer in Path B output
    console.log("\n[F7] No AI footer in Path B output");
    const f7 = await apiCall("POST", "/api/generate", user, {
      generationPath: "B",
      description: "Simple one-page mutual NDA between two Indian startups. Mumbai jurisdiction. 1 year term.",
    });
    const f7Doc = f7.body?.document as { id?: string; currentText?: string } | undefined;
    if (f7Doc?.id) docIdsToClean.push(f7Doc.id);
    const f7Text = (f7Doc?.currentText || "").toLowerCase();
    const hasAIFooter = f7Text.includes("ai-generated draft") || f7Text.includes("requires lawyer review before use");
    record(
      "No AI footer in Path B document",
      f7.status === 200 && !hasAIFooter,
      `status=${f7.status}, hasAIFooter=${hasAIFooter}`
    );

    // ==========================================
    // C. VALIDATION SCHEMA
    // ==========================================

    // F8: Path A with neither templateId nor templateText → 400
    console.log("\n[F8] Path A with no template source → 400");
    const f8 = await apiCall("POST", "/api/generate", user, {
      generationPath: "A",
      variables: { foo: "bar" },
    });
    record(
      "No templateId or templateText → 400",
      f8.status === 400,
      `status=${f8.status}`
    );

    // F9: Invalid templateId format → 400
    console.log("\n[F9] Invalid templateId → 400");
    const f9 = await apiCall("POST", "/api/generate", user, {
      generationPath: "A",
      templateId: "not-a-uuid",
      variables: {},
    });
    record(
      "Invalid UUID templateId → 400",
      f9.status === 400,
      `status=${f9.status}`
    );

    // ==========================================
    // D. CUSTOMIZE FLOW (FORK STILL WORKS)
    // ==========================================

    // F10: Customize creates personal copy
    console.log("\n[F10] Customize (fork) creates personal copy");
    const f10 = await apiCall("POST", "/api/templates-save", user, {
      title: "Customized NDA",
      category: "NDA",
      jurisdiction: "India",
      originalText: TEST_TEMPLATE,
      variables: ["date", "party_1", "party_2", "term_years"],
      variableSchema: [
        { key: "date", label: "Date", type: "text" },
        { key: "party_1", label: "Party 1", type: "text" },
        { key: "party_2", label: "Party 2", type: "text" },
        { key: "term_years", label: "Term Years", type: "text" },
      ],
    });
    const f10TemplateId = ((f10.body?.template as { id?: string })?.id) || null;
    if (f10TemplateId) templateIdsToClean.push(f10TemplateId);
    record(
      "Customize creates template",
      f10.status === 200 && !!f10TemplateId,
      `status=${f10.status}, id=${f10TemplateId}`
    );

    // F11: Forked template appears in list
    console.log("\n[F11] Forked template appears in My Templates");
    const f11 = await apiCall("GET", "/api/templates-list", user);
    const f11Templates = (f11.body?.templates || []) as Array<{ id: string; title: string }>;
    const f11Found = f11Templates.some((t) => t.title === "Customized NDA");
    record(
      "Customized template in list",
      f11.status === 200 && f11Found,
      `status=${f11.status}, found=${f11Found}, count=${f11Templates.length}`
    );

    // ==========================================
    // E. SECURITY
    // ==========================================

    // F12: XSS in templateText
    console.log("\n[F12] XSS in templateText — sanitized");
    const f12 = await apiCall("POST", "/api/generate", user, {
      generationPath: "A",
      templateText: `Agreement between {{party_1}} and {{party_2}}.\n<script>alert('xss')</script>\nGoverned by laws of India.`,
      templateCategory: "NDA",
      templateTitle: "XSS Test",
      variables: { party_1: "Acme", party_2: "Beta" },
    });
    const f12Doc = f12.body?.document as { id?: string; currentText?: string } | undefined;
    if (f12Doc?.id) docIdsToClean.push(f12Doc.id);
    const f12HasScript = (f12Doc?.currentText || "").includes("<script>");
    record(
      "XSS script tags not in output",
      f12.status === 200 && !f12HasScript,
      `status=${f12.status}, hasScript=${f12HasScript}`
    );

    // F13: Oversized templateText → 400
    console.log("\n[F13] Oversized templateText → 400");
    const f13 = await apiCall("POST", "/api/generate", user, {
      generationPath: "A",
      templateText: "x".repeat(600000),
      templateCategory: "NDA",
      templateTitle: "Oversized",
      variables: {},
    });
    record(
      "600k chars templateText → 400",
      f13.status === 400,
      `status=${f13.status}`
    );

  } catch (err) {
    console.error("\nTest crashed:", err);
  } finally {
    // Cleanup
    console.log("\nCleaning up...");
    for (const docId of docIdsToClean) {
      try { await apiCall("POST", "/api/documents/delete", user, { documentId: docId }); } catch { /* ignore */ }
    }
    for (const templateId of templateIdsToClean) {
      try { await apiCall("POST", "/api/templates-delete", user, { templateId }); } catch { /* ignore */ }
    }
    try { await admin.auth.admin.deleteUser(user.id); } catch { /* ignore */ }
  }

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
  console.error("Feature test suite crashed:", err);
  process.exit(2);
});
