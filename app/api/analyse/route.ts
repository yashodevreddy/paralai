import { NextRequest, NextResponse } from "next/server";
import { callClaude } from "@/lib/anthropic";
import { RISK_ANALYSIS_PROMPT } from "@/lib/prompts";
import { getDocument, saveDocument } from "@/lib/storage";
import { parseJsonFromResponse } from "@/lib/parse-json";

export async function POST(request: NextRequest) {
  try {
    const { documentId } = await request.json();

    if (!documentId) {
      return NextResponse.json(
        { error: "documentId is required" },
        { status: 400 }
      );
    }

    const doc = getDocument(documentId);
    if (!doc) {
      return NextResponse.json(
        { error: "Document not found" },
        { status: 404 }
      );
    }

    const result = await callClaude(
      RISK_ANALYSIS_PROMPT,
      [{ role: "user", content: `Document text:\n\n${doc.currentText}` }],
      4000
    );

    let analysis;
    try {
      analysis = parseJsonFromResponse(result) as Record<string, unknown>;
    } catch {
      console.error("Raw Claude response:", result);
      return NextResponse.json(
        { error: "Failed to parse AI analysis results" },
        { status: 500 }
      );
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

    saveDocument(doc);

    return NextResponse.json({
      riskLevel: doc.riskLevel,
      riskFlags: doc.riskFlags,
    });
  } catch (error) {
    console.error("Analyse error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Analysis failed" },
      { status: 500 }
    );
  }
}
