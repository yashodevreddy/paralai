import { NextRequest, NextResponse } from "next/server";
import { writeFileSync, unlinkSync } from "fs";
import path from "path";
import { extractText } from "@/lib/extract-text";
import { callClaude } from "@/lib/anthropic";
import { EXTRACTION_PROMPT } from "@/lib/prompts";
import { saveDocument, generateId } from "@/lib/storage";
import { parseJsonFromResponse } from "@/lib/parse-json";
import { Document } from "@/lib/types";
import { validateFile } from "@/lib/validation";
import { checkRateLimit } from "@/lib/rate-limit";
import { requireAuth } from "@/lib/auth";

export async function POST(request: NextRequest) {
  let filePath = "";
  try {
    const auth = await requireAuth(request);
    if (!auth.success) return auth.response;

    const rateCheck = checkRateLimit(request, "ai");
    if (!rateCheck.success) return rateCheck.response;

    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    const fileCheck = validateFile(file);
    if (!fileCheck.success) return fileCheck.response;

    const ext = path.extname(file!.name).toLowerCase();

    const arrayBuffer = await file!.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const fileName = `${generateId()}-${path.basename(file!.name)}`;
    filePath = path.join(process.cwd(), "uploads", fileName);
    writeFileSync(filePath, buffer);

    const text = await extractText(buffer, ext);

    // Clean up uploaded file after text extraction
    try { unlinkSync(filePath); } catch { /* ignore cleanup errors */ }
    filePath = "";

    if (!text.trim()) {
      return NextResponse.json({ error: "Could not extract text from the file" }, { status: 400 });
    }

    const extractionResult = await callClaude(
      EXTRACTION_PROMPT,
      [{ role: "user", content: `Document text:\n\n${text}` }],
      2000
    );

    let extracted;
    try {
      extracted = parseJsonFromResponse(extractionResult) as {
        document_type?: string;
        parties?: { party_1?: string; party_2?: string };
        jurisdiction?: string;
        governing_law?: string;
        effective_date?: string;
        summary?: string;
      };
    } catch {
      console.error("Failed to parse AI extraction results");
      return NextResponse.json({ error: "Failed to parse AI extraction results" }, { status: 500 });
    }

    let structuredName = file!.name;
    const docTypeRaw = extracted.document_type || "";
    const p1 = extracted.parties?.party_1 || "";
    const p2 = extracted.parties?.party_2 || "";
    if (docTypeRaw) {
      const typeAbbrevs: [string, string][] = [
        ["non-disclosure", "NDA"], ["nda", "NDA"],
        ["memorandum of understanding", "MoU"], ["mou", "MoU"],
        ["power of attorney", "PoA"], ["poa", "PoA"],
        ["service agreement", "Service Agreement"],
        ["employment agreement", "Employment Agreement"],
        ["shareholder agreement", "Shareholder Agreement"],
        ["lease", "Lease Agreement"], ["loan", "Loan Agreement"],
        ["partnership", "Partnership Agreement"],
      ];
      const lower = docTypeRaw.toLowerCase();
      const shortType = typeAbbrevs.find(([key]) => lower.includes(key))?.[1] || docTypeRaw;
      const partyDesc = [p1, p2].filter(Boolean).map(p => p.split(/\s+/).slice(0, 2).join(" ")).join(" & ");
      structuredName = partyDesc ? `${shortType} - ${partyDesc}` : shortType;
    }

    const now = new Date().toISOString();
    const doc: Document = {
      id: generateId(),
      fileName: structuredName,
      filePath: "",
      originalText: text,
      currentText: text,
      documentType: extracted.document_type || "",
      parties: { party1: extracted.parties?.party_1 || "", party2: extracted.parties?.party_2 || "" },
      jurisdiction: extracted.jurisdiction || "India",
      governingLaw: extracted.governing_law || "",
      effectiveDate: extracted.effective_date || "",
      summary: extracted.summary || "",
      riskLevel: "",
      riskFlags: [],
      extractedContext: {
        documentType: extracted.document_type || "",
        parties: { party1: extracted.parties?.party_1 || "", party2: extracted.parties?.party_2 || "" },
        jurisdiction: extracted.jurisdiction || "India",
        governingLaw: extracted.governing_law || "",
        effectiveDate: extracted.effective_date || "",
        summary: extracted.summary || "",
      },
      createdAt: now,
      updatedAt: now,
    };

    await saveDocument(doc, auth.userId);
    return NextResponse.json({ document: doc });
  } catch (error) {
    // Clean up file on error
    if (filePath) { try { unlinkSync(filePath); } catch { /* ignore */ } }
    console.error("Extract error:", error);
    return NextResponse.json(
      { error: "Extraction failed" },
      { status: 500 }
    );
  }
}
