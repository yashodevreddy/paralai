import { NextRequest, NextResponse } from "next/server";
import { callClaude } from "@/lib/anthropic";
import { GENERATION_PROMPT } from "@/lib/prompts";
import { getTemplate, saveDocument, generateId } from "@/lib/storage";
import { Document } from "@/lib/types";
import { generateSchema, validateBody } from "@/lib/validation";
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
    const validation = validateBody(generateSchema, body);
    if (!validation.success) return validation.response;
    const data = validation.data;

    let generatedText = "";
    let docType = "";
    let docName = "";
    let prefilledContext: { documentType?: string; parties?: { party1?: string; party2?: string }; jurisdiction?: string; governingLaw?: string; effectiveDate?: string } | undefined;

    if (data.generationPath === "A") {
      let originalText: string;
      let category: string;
      let title: string;

      if ("templateId" in data && data.templateId) {
        // User's saved template — fetch from Supabase
        const template = await getTemplate(data.templateId, auth.userId);
        if (!template) {
          return NextResponse.json({ error: "Template not found" }, { status: 404 });
        }
        originalText = template.originalText;
        category = template.category;
        title = template.title;
      } else if ("templateText" in data && data.templateText) {
        // Built-in template — text sent directly
        originalText = data.templateText;
        category = data.templateCategory;
        title = data.templateTitle;
      } else {
        return NextResponse.json({ error: "Either templateId or templateText is required" }, { status: 400 });
      }

      let filledText = originalText;
      if (data.variables) {
        for (const [key, value] of Object.entries(data.variables)) {
          if (String(value).trim()) {
            const regex = new RegExp(`\\{\\{${key}\\}\\}`, "g");
            filledText = filledText.replace(regex, String(value));
          }
        }
      }

      // Replace any remaining unfilled {{placeholders}} with blank lines
      filledText = filledText.replace(/\{\{[^}]+\}\}/g, "_____________");

      const consistencyPrompt = `You are a senior legal draftsman reviewing a filled-in template under Indian law.

Review this document for:
1. Internal inconsistencies between clauses (e.g., conflicting dates, mismatched party names, contradictory terms).
2. Legal correctness under Indian law — flag anything that would be void or unenforceable.
3. Proper formatting and numbering consistency.

Blank fields marked with "_____________ " are intentionally left empty for the user to fill in later. Do NOT fill them in or remove them.

Return ONLY the final document text. Do NOT add any commentary, recommendations, quality checks, notes, or any text that is not part of the legal document itself.`;

      assertWithinDocSize(filledText);

      generatedText = await callClaude(
        consistencyPrompt,
        [{ role: "user", content: `Document:\n\n${filledText}` }],
        16000,
        { userId: auth.userId }
      );

      docType = category;
      const typeAbbrevs: [string, string][] = [
        ["non-disclosure", "NDA"], ["nda", "NDA"],
        ["memorandum of understanding", "MoU"], ["mou", "MoU"],
        ["power of attorney", "PoA"], ["poa", "PoA"],
        ["service agreement", "Service Agreement"], ["employment", "Employment Agreement"],
        ["shareholder", "Shareholder Agreement"], ["lease", "Lease Agreement"],
        ["loan", "Loan Agreement"], ["partnership", "Partnership Agreement"],
      ];
      const catLower = category.toLowerCase();
      const shortType = typeAbbrevs.find(([key]) => catLower.includes(key))?.[1] || category;
      const varValues = data.variables ? Object.values(data.variables).filter(Boolean).slice(0, 2).map(v => String(v).split(/\s+/).slice(0, 2).join(" ")) : [];
      docName = varValues.length > 0 ? `${shortType} - ${varValues.join(" & ")}` : `${shortType} - ${title}`;
    } else {
      prefilledContext = body.prefilledContext;
      let prompt = data.description;
      if (prefilledContext) {
        prompt = `Context from reviewed document:
- Document Type: ${prefilledContext.documentType || "Not specified"}
- Parties: ${prefilledContext.parties?.party1 || "Party 1"} and ${prefilledContext.parties?.party2 || "Party 2"}
- Jurisdiction: ${prefilledContext.jurisdiction || "India"}
- Governing Law: ${prefilledContext.governingLaw || "Laws of India"}
- Effective Date: ${prefilledContext.effectiveDate || "Not specified"}

Lawyer's instructions:
${data.description}`;
      }

      generatedText = await callClaude(
        GENERATION_PROMPT,
        [{ role: "user", content: prompt }],
        16000,
        { userId: auth.userId }
      );

      docType = prefilledContext?.documentType || "Generated Document";
      try {
        const titleResult = await callClaude(
          `Generate a document title. Maximum 8 words total. Format: {Type} - {3-4 word descriptor}
Use short type names: NDA, Service Agreement, Employment Agreement, MoU, PoA, Shareholder Agreement.
The descriptor should identify parties or purpose.
Examples: NDA - Mutual TechCorp Partnership | Employment Agreement - Senior Developer Offer
Return ONLY the title. Nothing else.`,
          [{ role: "user", content: data.description }],
          25,
          { userId: auth.userId, tier: "fast" }
        );
        const firstLine = titleResult.trim().split("\n")[0].replace(/["'*#`]/g, "").trim();
        docName = firstLine.split(/\s+/).slice(0, 8).join(" ") || "Generated Document";
      } catch {
        docName = "Generated Document";
      }
    }

    const now = new Date().toISOString();
    const doc: Document = {
      id: generateId(),
      fileName: docName || `Generated ${docType}`,
      filePath: "",
      originalText: generatedText,
      currentText: generatedText,
      documentType: docType,
      parties: { party1: prefilledContext?.parties?.party1 || "", party2: prefilledContext?.parties?.party2 || "" },
      jurisdiction: prefilledContext?.jurisdiction || "India",
      governingLaw: prefilledContext?.governingLaw || "Laws of India",
      effectiveDate: prefilledContext?.effectiveDate || "",
      summary: "",
      riskLevel: "",
      riskFlags: [],
      extractedContext: {
        documentType: docType,
        parties: { party1: prefilledContext?.parties?.party1 || "", party2: prefilledContext?.parties?.party2 || "" },
        jurisdiction: prefilledContext?.jurisdiction || "India",
        governingLaw: prefilledContext?.governingLaw || "Laws of India",
        effectiveDate: prefilledContext?.effectiveDate || "",
        summary: "",
      },
      createdAt: now,
      updatedAt: now,
    };

    await saveDocument(doc, auth.userId);
    return NextResponse.json({ document: doc });
  } catch (error) {
    if (error instanceof BudgetExceededError) {
      return NextResponse.json({ error: "Daily AI budget exceeded" }, { status: 429 });
    }
    if (error instanceof DocTooLargeError) {
      return NextResponse.json({ error: "Document is too large to process" }, { status: 413 });
    }
    logger.error({ err: error }, "Generate failed");
    return NextResponse.json(
      { error: "Generation failed" },
      { status: 500 }
    );
  }
}
