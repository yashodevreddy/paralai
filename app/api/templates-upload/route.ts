import { NextRequest, NextResponse } from "next/server";
import path from "path";
import { extractText } from "@/lib/extract-text";
import { saveTemplate, getTemplates, generateId } from "@/lib/storage";
import { Template } from "@/lib/types";
import { validateFile, templateUploadFieldsSchema, validateBody } from "@/lib/validation";
import { checkRateLimit } from "@/lib/rate-limit";
import { requireAuth } from "@/lib/auth";
import { logger } from "@/lib/logger";

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth(request);
    if (!auth.success) return auth.response;

    const rateCheck = await checkRateLimit(request, "general", auth.userId);
    if (!rateCheck.success) return rateCheck.response;

    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    const fieldValidation = validateBody(templateUploadFieldsSchema, {
      title: formData.get("title") ?? undefined,
      category: formData.get("category") ?? undefined,
      jurisdiction: formData.get("jurisdiction") ?? undefined,
      scope: formData.get("scope") ?? undefined,
    });
    if (!fieldValidation.success) return fieldValidation.response;
    const { title, category, jurisdiction, scope } = fieldValidation.data;

    const fileCheck = validateFile(file);
    if (!fileCheck.success) return fileCheck.response;

    const ext = path.extname(file!.name).toLowerCase();

    const arrayBuffer = await file!.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const text = await extractText(buffer, ext);

    const variableMatches = text.match(/\{\{([^}]+)\}\}/g) || [];
    // Cap at 200 unique placeholders so a pathological template with 10k+ {{vars}}
    // can't DoS schema generation or blow up the JSON column in Postgres.
    const variables = Array.from(
      new Set(variableMatches.map((v: string) => v.replace(/\{\{|\}\}/g, "").trim()))
    ).slice(0, 200);
    const variableSchema = variables.map((v) => ({
      key: v,
      label: v.replace(/_/g, " ").replace(/\b\w/g, (c: string) => c.toUpperCase()),
      type: v.toLowerCase().includes("date") ? "date" as const : "text" as const,
    }));

    const existingTemplates = await getTemplates(auth.userId);
    const existing = existingTemplates.find(
      (t) => t.title.toLowerCase() === (title || file!.name).toLowerCase()
    );
    const version = existing ? existing.version + 1 : 1;

    const template: Template = {
      id: generateId(),
      title: title || file!.name.replace(/\.[^.]+$/, ""),
      category,
      jurisdiction,
      filePath: "",
      originalText: text,
      variables,
      variableSchema,
      version,
      scope,
      createdAt: new Date().toISOString(),
    };

    await saveTemplate(template, auth.userId);
    return NextResponse.json({ template });
  } catch (error) {
    logger.error({ err: error }, "Template upload failed");
    return NextResponse.json(
      { error: "Upload failed" },
      { status: 500 }
    );
  }
}
