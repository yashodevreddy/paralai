import { NextRequest, NextResponse } from "next/server";
import { callClaude } from "@/lib/anthropic";
import { EDITOR_PROMPT } from "@/lib/prompts";
import { getDocument, saveDocument } from "@/lib/storage";

export async function POST(request: NextRequest) {
  try {
    const { documentId, instructions } = await request.json();

    if (!documentId || !instructions) {
      return NextResponse.json(
        { error: "documentId and instructions are required" },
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
      EDITOR_PROMPT,
      [
        {
          role: "user",
          content: `Current document text:\n\n${doc.currentText}\n\n---\n\nInstructions:\n${instructions}`,
        },
      ],
      8000
    );

    // Split result into modified document and changes list
    const changesSeparator = "--- CHANGES MADE ---";
    const separatorIndex = result.indexOf(changesSeparator);

    let modifiedText = result;
    let changesSummary = "";

    if (separatorIndex !== -1) {
      modifiedText = result.substring(0, separatorIndex).trim();
      changesSummary = result.substring(separatorIndex + changesSeparator.length).trim();
    }

    // Update only currentText, never originalText
    doc.currentText = modifiedText;
    saveDocument(doc);

    return NextResponse.json({
      modifiedText,
      changesSummary,
      documentId: doc.id,
    });
  } catch (error) {
    console.error("Edit error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Edit failed" },
      { status: 500 }
    );
  }
}
