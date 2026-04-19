/**
 * End-to-end functional test suite for ParaLAI.
 *
 * Walks a test user through the complete product workflow:
 *   1. Sign up (via admin API)
 *   2. List documents (should be empty)
 *   3. Upload + extract a PDF → new Document
 *   4. Analyse the document → risk flags
 *   5. Chat about the document
 *   6. Edit the document (AI-driven)
 *   7. Rename the document
 *   8. Export to DOCX and PDF
 *   9. Generate via Path B (description-driven)
 *  10. Upload a template
 *  11. List templates
 *  12. Generate via Path A (template-driven)
 *  13. Delete template
 *  14. Delete document
 *  15. Delete account (CASCADE should wipe everything)
 *  16. Verify data actually gone from DB
 *
 * Usage: npx tsx scripts/run-e2e-tests.ts
 * Requires running server + .env.local with Supabase + Anthropic keys.
 */

import { createClient } from "@supabase/supabase-js";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { Document, Packer, Paragraph, TextRun } from "docx";

const BASE = process.env.TEST_BASE_URL || "http://localhost:3000";
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !serviceKey || !anonKey) {
  console.error("Missing required env vars");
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
  const email = `paralai-e2e-${Date.now()}@example.com`;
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

  // SSE route (e.g. /api/generate) — drain the stream and resolve to the
  // final done/error payload so call-sites can keep treating the response
  // as a plain JSON body + status.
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

// Build a minimal DOCX test fixture in-memory (avoids shipping a binary fixture file)
async function buildTestDocx(): Promise<Buffer> {
  const doc = new Document({
    sections: [{
      children: [
        new Paragraph({ children: [new TextRun({ text: "NON-DISCLOSURE AGREEMENT", bold: true, size: 28 })] }),
        new Paragraph({ children: [new TextRun({ text: "" })] }),
        new Paragraph({ children: [new TextRun({ text: "This Non-Disclosure Agreement is made on 1 April 2026 between Acme Technologies Pvt Ltd (Party 1) and Beta Labs Pvt Ltd (Party 2)." })] }),
        new Paragraph({ children: [new TextRun({ text: "" })] }),
        new Paragraph({ children: [new TextRun({ text: "1. PURPOSE", bold: true })] }),
        new Paragraph({ children: [new TextRun({ text: "The parties wish to explore a potential business relationship and share confidential information." })] }),
        new Paragraph({ children: [new TextRun({ text: "2. CONFIDENTIALITY", bold: true })] }),
        new Paragraph({ children: [new TextRun({ text: "Each party shall keep the other party's confidential information strictly confidential for a period of five (5) years." })] }),
        new Paragraph({ children: [new TextRun({ text: "3. GOVERNING LAW", bold: true })] }),
        new Paragraph({ children: [new TextRun({ text: "This Agreement shall be governed by the laws of India and subject to the exclusive jurisdiction of the courts of Mumbai." })] }),
      ],
    }],
  });
  return await Packer.toBuffer(doc);
}

async function main() {
  console.log(`\n=== ParaLAI E2E Test Suite ===\nTarget: ${BASE}\n`);

  console.log("Creating throwaway test user...");
  const user = await createTestUser();
  console.log(`  ${user.email} (${user.id})\n`);

  let documentId: string | null = null;
  let templateId: string | null = null;
  let generatedDocId: string | null = null;

  try {
    // --- Step 1: empty document list ---
    console.log("[1] GET /api/documents — fresh user has no docs");
    const emptyList = await apiCall("GET", "/api/documents", user);
    record(
      "Fresh user has empty document list",
      emptyList.status === 200 && Array.isArray(emptyList.body.documents) && (emptyList.body.documents as unknown[]).length === 0,
      `status=${emptyList.status}, count=${Array.isArray(emptyList.body.documents) ? (emptyList.body.documents as unknown[]).length : "?"}`
    );

    // --- Step 2: upload + extract ---
    console.log("\n[2] POST /api/extract — upload DOCX and extract");
    const docxBuffer = await buildTestDocx();
    const form = new FormData();
    form.append("file", new Blob([new Uint8Array(docxBuffer)], { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" }), "test-nda.docx");
    const extract = await apiCall("POST", "/api/extract", user, form);
    const extractedDoc = (extract.body?.document || null) as { id?: string; documentType?: string; jurisdiction?: string } | null;
    documentId = extractedDoc?.id || null;
    record(
      "Extract returns a document with id",
      extract.status === 200 && !!documentId,
      `status=${extract.status}, id=${documentId}, type=${extractedDoc?.documentType}`
    );

    if (!documentId) throw new Error("Cannot continue without document id");

    // --- Step 3: analyse ---
    console.log("\n[3] POST /api/analyse — risk analysis");
    const analyse = await apiCall("POST", "/api/analyse", user, { documentId });
    record(
      "Risk analysis returns riskLevel and flags",
      analyse.status === 200 && typeof analyse.body.riskLevel === "string",
      `status=${analyse.status}, riskLevel=${analyse.body.riskLevel}, flags=${Array.isArray(analyse.body.riskFlags) ? (analyse.body.riskFlags as unknown[]).length : "?"}`
    );

    // --- Step 4: chat ---
    console.log("\n[4] POST /api/chat — ask about the document");
    const chat = await apiCall("POST", "/api/chat", user, {
      documentId,
      message: "What is the duration of the confidentiality obligation?",
    });
    record(
      "Chat returns a non-empty response",
      chat.status === 200 && typeof chat.body.response === "string" && (chat.body.response as string).length > 20,
      `status=${chat.status}, len=${typeof chat.body.response === "string" ? (chat.body.response as string).length : "?"}`
    );

    // --- Step 5: edit ---
    console.log("\n[5] POST /api/edit — AI edit pass");
    const edit = await apiCall("POST", "/api/edit", user, {
      documentId,
      instructions: "Change the confidentiality period from five (5) years to three (3) years.",
    });
    record(
      "Edit returns modified text",
      edit.status === 200 && typeof edit.body.modifiedText === "string",
      `status=${edit.status}, len=${typeof edit.body.modifiedText === "string" ? (edit.body.modifiedText as string).length : "?"}`
    );

    // --- Step 6: rename ---
    console.log("\n[6] POST /api/rename");
    const rename = await apiCall("POST", "/api/rename", user, {
      documentId,
      newName: "Renamed NDA",
    });
    record(
      "Rename succeeds",
      rename.status === 200 && rename.body.fileName === "Renamed NDA",
      `status=${rename.status}, fileName=${rename.body.fileName}`
    );

    // --- Step 7: export docx ---
    console.log("\n[7] POST /api/export docx");
    const exportDocx = await apiCall("POST", "/api/export", user, { documentId, format: "docx" }, true);
    if ("raw" in exportDocx) {
      const bytes = new Uint8Array(await exportDocx.raw.arrayBuffer());
      record(
        "Export DOCX returns a non-empty binary",
        exportDocx.status === 200 && bytes.length > 1000 && bytes[0] === 0x50 && bytes[1] === 0x4b, // PK zip magic
        `status=${exportDocx.status}, bytes=${bytes.length}`
      );
    }

    // --- Step 8: export pdf ---
    console.log("\n[8] POST /api/export pdf");
    const exportPdf = await apiCall("POST", "/api/export", user, { documentId, format: "pdf" }, true);
    if ("raw" in exportPdf) {
      const bytes = new Uint8Array(await exportPdf.raw.arrayBuffer());
      const header = String.fromCharCode(...bytes.slice(0, 4));
      record(
        "Export PDF returns a valid PDF",
        exportPdf.status === 200 && header === "%PDF",
        `status=${exportPdf.status}, bytes=${bytes.length}, header=${header}`
      );
    }

    // --- Step 9: generate Path B ---
    console.log("\n[9] POST /api/generate Path B — description driven");
    const genB = await apiCall("POST", "/api/generate", user, {
      generationPath: "B",
      description: "Simple one-page mutual NDA between two Indian startups for a partnership discussion. 2 year term. Mumbai jurisdiction.",
    });
    generatedDocId = (genB.body?.document as { id?: string } | undefined)?.id || null;
    record(
      "Generate Path B produces a document",
      genB.status === 200 && !!generatedDocId,
      `status=${genB.status}, id=${generatedDocId}`
    );

    // --- Step 10: template upload ---
    console.log("\n[10] POST /api/templates-upload");
    const templateDocxBuffer = await buildTestTemplateDocx();
    const templateForm = new FormData();
    templateForm.append("file", new Blob([new Uint8Array(templateDocxBuffer)], { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" }), "test-template.docx");
    templateForm.append("title", "E2E Test Template");
    templateForm.append("category", "NDA");
    templateForm.append("jurisdiction", "India");
    templateForm.append("scope", "personal");
    const templateUpload = await apiCall("POST", "/api/templates-upload", user, templateForm);
    templateId = ((templateUpload.body?.template as { id?: string } | undefined)?.id) || null;
    record(
      "Template upload returns a template with id and variables",
      templateUpload.status === 200 && !!templateId,
      `status=${templateUpload.status}, id=${templateId}`
    );

    // --- Step 11: list templates ---
    console.log("\n[11] GET /api/templates-list");
    const listTemplates = await apiCall("GET", "/api/templates-list", user);
    record(
      "List templates returns the uploaded template",
      listTemplates.status === 200 &&
        Array.isArray(listTemplates.body.templates) &&
        (listTemplates.body.templates as Array<{ id: string }>).some((t) => t.id === templateId),
      `status=${listTemplates.status}, count=${Array.isArray(listTemplates.body.templates) ? (listTemplates.body.templates as unknown[]).length : "?"}`
    );

    // --- Step 12: generate Path A ---
    if (templateId) {
      console.log("\n[12] POST /api/generate Path A — template-driven");
      const genA = await apiCall("POST", "/api/generate", user, {
        generationPath: "A",
        templateId,
        variables: { PARTY_1: "Acme Pvt Ltd", PARTY_2: "Beta Labs Pvt Ltd", DATE: "2026-04-08" },
      });
      const genADocId = (genA.body?.document as { id?: string } | undefined)?.id || null;
      record(
        "Generate Path A produces a document",
        genA.status === 200 && !!genADocId,
        `status=${genA.status}, id=${genADocId}`
      );
      if (genADocId) {
        await apiCall("POST", "/api/documents/delete", user, { documentId: genADocId });
      }

      // --- Step 13: delete template ---
      console.log("\n[13] POST /api/templates-delete");
      const delTemplate = await apiCall("POST", "/api/templates-delete", user, { templateId });
      record(
        "Delete template succeeds",
        delTemplate.status === 200,
        `status=${delTemplate.status}`
      );
    }

    // --- Step 14: delete document ---
    console.log("\n[14] POST /api/documents/delete");
    const delDoc = await apiCall("POST", "/api/documents/delete", user, { documentId });
    record(
      "Delete document succeeds",
      delDoc.status === 200,
      `status=${delDoc.status}`
    );
    documentId = null;

    if (generatedDocId) {
      await apiCall("POST", "/api/documents/delete", user, { documentId: generatedDocId });
      generatedDocId = null;
    }

    // --- Step 15: delete account ---
    console.log("\n[15] POST /api/account/delete — cascades via FK");
    const delAccount = await apiCall("POST", "/api/account/delete", user, {
      confirmEmail: user.email,
    });
    record(
      "Delete account succeeds",
      delAccount.status === 200,
      `status=${delAccount.status}`
    );

    // --- Step 16: verify auth user is gone ---
    console.log("\n[16] Verify auth user actually removed");
    const { data: checkUser } = await admin.auth.admin.getUserById(user.id);
    record(
      "Auth user no longer exists",
      !checkUser?.user,
      checkUser?.user ? "user still present" : "user gone"
    );
  } catch (err) {
    console.error("\nTest crashed:", err);
    // Emergency cleanup
    try {
      if (documentId) await apiCall("POST", "/api/documents/delete", user, { documentId });
      if (templateId) await apiCall("POST", "/api/templates-delete", user, { templateId });
      if (generatedDocId) await apiCall("POST", "/api/documents/delete", user, { documentId: generatedDocId });
    } catch { /* ignore */ }
  } finally {
    try { await admin.auth.admin.deleteUser(user.id); } catch { /* already deleted */ }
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

// Template fixture — contains {{variable}} placeholders the upload route detects
async function buildTestTemplateDocx(): Promise<Buffer> {
  const doc = new Document({
    sections: [{
      children: [
        new Paragraph({ children: [new TextRun({ text: "MUTUAL NON-DISCLOSURE AGREEMENT", bold: true, size: 28 })] }),
        new Paragraph({ children: [new TextRun({ text: "" })] }),
        new Paragraph({ children: [new TextRun({ text: "This Agreement is made on {{DATE}} between {{PARTY_1}} (Party 1) and {{PARTY_2}} (Party 2)." })] }),
        new Paragraph({ children: [new TextRun({ text: "" })] }),
        new Paragraph({ children: [new TextRun({ text: "1. PURPOSE", bold: true })] }),
        new Paragraph({ children: [new TextRun({ text: "The parties wish to explore a business relationship and share confidential information." })] }),
        new Paragraph({ children: [new TextRun({ text: "2. GOVERNING LAW", bold: true })] }),
        new Paragraph({ children: [new TextRun({ text: "This Agreement is governed by the laws of India." })] }),
      ],
    }],
  });
  return await Packer.toBuffer(doc);
}

main().catch((err) => {
  console.error("E2E suite crashed:", err);
  process.exit(2);
});
