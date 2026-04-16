import { NextRequest, NextResponse } from "next/server";
import { getDocuments } from "@/lib/storage";
import { requireAuth } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { logger } from "@/lib/logger";

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAuth(request);
    if (!auth.success) return auth.response;

    const rateCheck = await checkRateLimit(request, "general", auth.userId);
    if (!rateCheck.success) return rateCheck.response;

    const documents = await getDocuments(auth.userId);
    return NextResponse.json({ documents });
  } catch (error) {
    logger.error({ err: error }, "Load documents failed");
    return NextResponse.json({ documents: [] });
  }
}
