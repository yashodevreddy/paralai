import { NextRequest, NextResponse } from "next/server";
import { getDocument, saveDocument } from "@/lib/storage";
import { cleanDisplayName } from "@/lib/clean-name";
import { renameSchema, validateBody } from "@/lib/validation";
import { checkRateLimit } from "@/lib/rate-limit";
import { requireAuth } from "@/lib/auth";
import { logger } from "@/lib/logger";

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth(request);
    if (!auth.success) return auth.response;

    const rateCheck = await checkRateLimit(request, "general", auth.userId);
    if (!rateCheck.success) return rateCheck.response;

    const body = await request.json();
    const validation = validateBody(renameSchema, body);
    if (!validation.success) return validation.response;
    const { documentId, newName } = validation.data;

    const doc = await getDocument(documentId, auth.userId);
    if (!doc) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }

    doc.fileName = cleanDisplayName(newName);
    await saveDocument(doc, auth.userId);

    return NextResponse.json({ success: true, fileName: doc.fileName });
  } catch (error) {
    logger.error({ err: error }, "Rename failed");
    return NextResponse.json(
      { error: "Rename failed" },
      { status: 500 }
    );
  }
}
