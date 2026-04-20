import { NextRequest, NextResponse } from "next/server";
import { callClaude } from "@/lib/anthropic";
import { EDITOR_PROMPT } from "@/lib/prompts";
import { getDocument, saveDocument } from "@/lib/storage";
import { editSchema, validateBody } from "@/lib/validation";
import { checkRateLimit } from "@/lib/rate-limit";
import { requireAuth } from "@/lib/auth";
import { assertWithinDocSize, BudgetExceededError, DocTooLargeError } from "@/lib/usage";
import { logger } from "@/lib/logger";

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth(request);
    if (!auth.success) return auth.response;

    const rateCheck = await checkRateLimit(request, "ai", auth.userId);
    if (!rateCheck.success) return rateCheck.response;

    const body = await request.json();
    const validation = validateBody(editSchema, body);
    if (!validation.success) return validation.response;
    const { documentId, instructions } = validation.data;

    const doc = await getDocument(documentId, auth.userId);
    if (!doc) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }

    assertWithinDocSize(doc.currentText);

    const result = await callClaude(
      EDITOR_PROMPT,
      [{ role: "user", content: `Current document text:\n\n${doc.currentText}\n\n---\n\nInstructions:\n${instructions}` }],
      16000,
      { userId: auth.userId }
    );

    // Parse changes summary — handle multiple separator formats the AI might use
    let modifiedText = result;
    let changesSummary = "";

    const separatorPatterns = [
      "--- CHANGES MADE ---",
      "---CHANGES MADE---",
      "## CHANGES MADE",
      "### CHANGES MADE",
      "**CHANGES MADE**",
      "CHANGES MADE:",
      "--- Changes Made ---",
      "## Changes Made",
    ];

    for (const sep of separatorPatterns) {
      const idx = result.indexOf(sep);
      if (idx !== -1) {
        modifiedText = result.substring(0, idx).trim();
        changesSummary = result.substring(idx + sep.length).trim();
        break;
      }
    }

    doc.currentText = modifiedText;
    // Invalidate any prior risk analysis — it reflects the pre-edit text.
    doc.riskLevel = "";
    doc.riskFlags = [];
    await saveDocument(doc, auth.userId);

    return NextResponse.json({ modifiedText, changesSummary, documentId: doc.id });
  } catch (error) {
    if (error instanceof BudgetExceededError) {
      return NextResponse.json({ error: "Daily AI budget exceeded" }, { status: 429 });
    }
    if (error instanceof DocTooLargeError) {
      return NextResponse.json({ error: "Document is too large to process" }, { status: 413 });
    }
    logger.error({ err: error }, "Edit failed");
    return NextResponse.json(
      { error: "Edit failed" },
      { status: 500 }
    );
  }
}
