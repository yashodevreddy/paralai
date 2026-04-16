import { NextRequest, NextResponse } from "next/server";
import { getTemplate, deleteTemplate } from "@/lib/storage";
import { templateDeleteSchema, validateBody } from "@/lib/validation";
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
    const validation = validateBody(templateDeleteSchema, body);
    if (!validation.success) return validation.response;
    const { templateId } = validation.data;

    const template = await getTemplate(templateId, auth.userId);
    if (!template) {
      return NextResponse.json({ error: "Template not found" }, { status: 404 });
    }

    await deleteTemplate(templateId, auth.userId);
    return NextResponse.json({ success: true });
  } catch (error) {
    logger.error({ err: error }, "Template delete failed");
    return NextResponse.json(
      { error: "Delete failed" },
      { status: 500 }
    );
  }
}
