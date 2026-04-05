import { NextRequest, NextResponse } from "next/server";
import { getDocument, saveDocument } from "@/lib/storage";
import { cleanDisplayName } from "@/lib/clean-name";

export async function POST(request: NextRequest) {
  try {
    const { documentId, newName } = await request.json();

    if (!documentId || !newName) {
      return NextResponse.json(
        { error: "documentId and newName are required" },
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

    doc.fileName = cleanDisplayName(newName);
    saveDocument(doc);

    return NextResponse.json({ success: true, fileName: doc.fileName });
  } catch (error) {
    console.error("Rename error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Rename failed" },
      { status: 500 }
    );
  }
}
