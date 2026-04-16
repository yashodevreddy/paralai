import { NextRequest, NextResponse } from "next/server";
import { saveTemplate, generateId } from "@/lib/storage";
import { Template } from "@/lib/types";
import { validateBody, templateSaveSchema } from "@/lib/validation";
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
    const validation = validateBody(templateSaveSchema, body);
    if (!validation.success) return validation.response;

    const { title, category, jurisdiction, originalText, variables, variableSchema } = validation.data;

    const template: Template = {
      id: generateId(),
      title,
      category,
      jurisdiction,
      filePath: "",
      originalText,
      variables,
      variableSchema,
      version: 1,
      scope: "personal",
      createdAt: new Date().toISOString(),
    };

    await saveTemplate(template, auth.userId);
    return NextResponse.json({ template });
  } catch (error) {
    logger.error({ err: error }, "Template save failed");
    return NextResponse.json(
      { error: "Failed to save template" },
      { status: 500 }
    );
  }
}
