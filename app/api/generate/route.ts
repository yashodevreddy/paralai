import { NextRequest, NextResponse } from "next/server";
import { callClaude } from "@/lib/anthropic";
import { GENERATION_PROMPT } from "@/lib/prompts";
import { getTemplate, saveDocument, generateId } from "@/lib/storage";
import { Document } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { generationPath, templateId, variables, description, prefilledContext } = body;

    let generatedText = "";
    let docType = "";
    let docName = "";

    if (generationPath === "A") {
      // Path A: Template-based generation
      if (!templateId) {
        return NextResponse.json(
          { error: "templateId is required for Path A" },
          { status: 400 }
        );
      }

      const template = getTemplate(templateId);
      if (!template) {
        return NextResponse.json(
          { error: "Template not found" },
          { status: 404 }
        );
      }

      // Fill in variables
      let filledText = template.originalText;
      if (variables && typeof variables === "object") {
        for (const [key, value] of Object.entries(variables)) {
          const regex = new RegExp(`\\{\\{${key}\\}\\}`, "g");
          filledText = filledText.replace(regex, value as string);
        }
      }

      // Ask Claude to run consistency check
      const consistencyPrompt = `You are a legal document quality checker specialising in Indian law.
Review this filled-in legal document for consistency, completeness, and correctness.
If there are any remaining unfilled placeholders (marked with {{}}), flag them.
If there are inconsistencies between clauses, flag them.
Return the final document with any corrections applied.
After the document, add a section called --- QUALITY CHECK --- listing any issues found and corrections made.`;

      generatedText = await callClaude(
        consistencyPrompt,
        [{ role: "user", content: `Filled document:\n\n${filledText}` }],
        8000
      );

      docType = template.category;
      // Build structured title: TYPE - descriptor from template + variables
      const typeAbbrevs: [string, string][] = [
        ["non-disclosure", "NDA"],
        ["nda", "NDA"],
        ["memorandum of understanding", "MoU"],
        ["mou", "MoU"],
        ["power of attorney", "PoA"],
        ["poa", "PoA"],
        ["service agreement", "Service Agreement"],
        ["employment", "Employment Agreement"],
        ["shareholder", "Shareholder Agreement"],
        ["lease", "Lease Agreement"],
        ["loan", "Loan Agreement"],
        ["partnership", "Partnership Agreement"],
      ];
      const catLower = template.category.toLowerCase();
      const shortType = typeAbbrevs.find(([key]) => catLower.includes(key))?.[1] || template.category;
      const varValues = variables ? Object.values(variables).filter(Boolean).slice(0, 2).map(v => String(v).split(/\s+/).slice(0, 2).join(" ")) : [];
      docName = varValues.length > 0 ? `${shortType} - ${varValues.join(" & ")}` : `${shortType} - ${template.title}`;
    } else if (generationPath === "B") {
      // Path B: Free-form description
      if (!description) {
        return NextResponse.json(
          { error: "description is required for Path B" },
          { status: 400 }
        );
      }

      let prompt = description;
      if (prefilledContext) {
        prompt = `Context from reviewed document:
- Document Type: ${prefilledContext.documentType || "Not specified"}
- Parties: ${prefilledContext.parties?.party1 || "Party 1"} and ${prefilledContext.parties?.party2 || "Party 2"}
- Jurisdiction: ${prefilledContext.jurisdiction || "India"}
- Governing Law: ${prefilledContext.governingLaw || "Laws of India"}
- Effective Date: ${prefilledContext.effectiveDate || "Not specified"}

Lawyer's instructions:
${description}`;
      }

      generatedText = await callClaude(
        GENERATION_PROMPT,
        [{ role: "user", content: prompt }],
        8000
      );

      docType = prefilledContext?.documentType || "Generated Document";
      // Ask Claude to generate a structured title from the description
      try {
        const titleResult = await callClaude(
          `Generate a document title in this exact format: {Document Type} - {3-4 word descriptor}

The document type should be a standard legal abbreviation or short name (e.g., NDA, Service Agreement, Employment Agreement, Shareholder Agreement, MoU, PoA).
The descriptor should identify what makes this specific document unique — parties, subject, or purpose.

Examples:
- NDA - Mutual TechCorp Partnership
- Service Agreement - Cloud Hosting SaaS
- Employment Agreement - Senior Developer Offer
- Shareholder Agreement - Series A Funding

Return ONLY the title. No quotes, no explanation, no extra text.`,
          [{ role: "user", content: description }],
          60
        );
        docName = titleResult.trim().replace(/["']/g, "") || "Generated Document";
      } catch {
        docName = "Generated Document";
      }
    } else {
      return NextResponse.json(
        { error: "generationPath must be 'A' or 'B'" },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const doc: Document = {
      id: generateId(),
      fileName: docName || `Generated ${docType}`,
      filePath: "",
      originalText: generatedText,
      currentText: generatedText,
      documentType: docType,
      parties: {
        party1: prefilledContext?.parties?.party1 || "",
        party2: prefilledContext?.parties?.party2 || "",
      },
      jurisdiction: prefilledContext?.jurisdiction || "India",
      governingLaw: prefilledContext?.governingLaw || "Laws of India",
      effectiveDate: prefilledContext?.effectiveDate || "",
      summary: "",
      riskLevel: "",
      riskFlags: [],
      extractedContext: {
        documentType: docType,
        parties: {
          party1: prefilledContext?.parties?.party1 || "",
          party2: prefilledContext?.parties?.party2 || "",
        },
        jurisdiction: prefilledContext?.jurisdiction || "India",
        governingLaw: prefilledContext?.governingLaw || "Laws of India",
        effectiveDate: prefilledContext?.effectiveDate || "",
        summary: "",
      },
      createdAt: now,
      updatedAt: now,
    };

    saveDocument(doc);

    return NextResponse.json({ document: doc });
  } catch (error) {
    console.error("Generate error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Generation failed" },
      { status: 500 }
    );
  }
}
