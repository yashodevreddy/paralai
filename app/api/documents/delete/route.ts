import { NextRequest, NextResponse } from "next/server";
import { getDocument, deleteDocument } from "@/lib/storage";
import { documentDeleteSchema, validateBody } from "@/lib/validation";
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
    const validation = validateBody(documentDeleteSchema, body);
    if (!validation.success) return validation.response;
    const { documentId } = validation.data;

    const doc = await getDocument(documentId, auth.userId);
    if (!doc) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }

    await deleteDocument(documentId, auth.userId);
    return NextResponse.json({ success: true });
  } catch (error) {
    logger.error({ err: error }, "Document delete failed");
    return NextResponse.json(
      { error: "Delete failed" },
      { status: 500 }
    );
  }
}
