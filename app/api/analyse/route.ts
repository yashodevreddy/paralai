import { NextRequest, NextResponse } from "next/server";
import { callClaude } from "@/lib/anthropic";
import { RISK_ANALYSIS_PROMPT } from "@/lib/prompts";
import { getDocument, saveDocument } from "@/lib/storage";
import { parseJsonFromResponse } from "@/lib/parse-json";
import { analyseSchema, validateBody } from "@/lib/validation";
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
    const validation = validateBody(analyseSchema, body);
    if (!validation.success) return validation.response;
    const { documentId } = validation.data;

    const doc = await getDocument(documentId, auth.userId);
    if (!doc) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }

    assertWithinDocSize(doc.currentText);

    const result = await callClaude(
      RISK_ANALYSIS_PROMPT,
      [{ role: "user", content: `Document text:\n\n${doc.currentText}` }],
      4000,
      { userId: auth.userId }
    );

    let analysis;
    try {
      analysis = parseJsonFromResponse(result) as Record<string, unknown>;
    } catch {
      logger.error({ userId: auth.userId, documentId }, "Failed to parse AI analysis results");
      return NextResponse.json({ error: "Failed to parse AI analysis results" }, { status: 500 });
    }

    const parsed = analysis as { overall_risk?: string; flags?: Array<{ severity: string; clause: string; issue: string; recommendation: string }> };
    doc.riskLevel = (parsed.overall_risk as "HIGH" | "MEDIUM" | "LOW") || "LOW";
    doc.riskFlags = (parsed.flags || []).map(
      (f: { severity: string; clause: string; issue: string; recommendation: string }) => ({
        severity: f.severity as "HIGH" | "MEDIUM" | "LOW",
        clause: f.clause,
        issue: f.issue,
        recommendation: f.recommendation,
      })
    );

    await saveDocument(doc, auth.userId);

    return NextResponse.json({ riskLevel: doc.riskLevel, riskFlags: doc.riskFlags });
  } catch (error) {
    if (error instanceof BudgetExceededError) {
      return NextResponse.json({ error: "Daily AI budget exceeded" }, { status: 429 });
    }
    if (error instanceof DocTooLargeError) {
      return NextResponse.json({ error: "Document is too large to process" }, { status: 413 });
    }
    logger.error({ err: error }, "Analyse failed");
    return NextResponse.json(
      { error: "Analysis failed" },
      { status: 500 }
    );
  }
}
