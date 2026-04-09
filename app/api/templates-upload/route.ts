import { NextRequest, NextResponse } from "next/server";
import { writeFileSync, unlinkSync } from "fs";
import path from "path";
import { extractText } from "@/lib/extract-text";
import { saveTemplate, getTemplates, generateId } from "@/lib/storage";
import { Template } from "@/lib/types";
import { validateFile } from "@/lib/validation";
import { checkRateLimit } from "@/lib/rate-limit";
import { requireAuth } from "@/lib/auth";

export async function POST(request: NextRequest) {
  let filePath = "";
  try {
    const auth = await requireAuth(request);
    if (!auth.success) return auth.response;

    const rateCheck = checkRateLimit(request, "general");
    if (!rateCheck.success) return rateCheck.response;

    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const title = formData.get("title") as string;
    const category = formData.get("category") as string || "Other";
    const jurisdiction = formData.get("jurisdiction") as string || "India";
    const scope = (formData.get("scope") as string || "firm") as "firm" | "personal";

    const fileCheck = validateFile(file);
    if (!fileCheck.success) return fileCheck.response;

    const ext = path.extname(file!.name).toLowerCase();

    const arrayBuffer = await file!.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const fileName = `template-${generateId()}-${path.basename(file!.name)}`;
    filePath = path.join(process.cwd(), "uploads", fileName);
    writeFileSync(filePath, buffer);

    const text = await extractText(buffer, ext);

    // Clean up uploaded file after text extraction
    try { unlinkSync(filePath); } catch { /* ignore cleanup errors */ }
    filePath = "";

    const variableMatches = text.match(/\{\{([^}]+)\}\}/g) || [];
    const variables = Array.from(new Set(variableMatches.map((v: string) => v.replace(/\{\{|\}\}/g, "").trim())));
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
    // Clean up file on error
    if (filePath) { try { unlinkSync(filePath); } catch { /* ignore */ } }
    console.error("Template upload error:", error);
    return NextResponse.json(
      { error: "Upload failed" },
      { status: 500 }
    );
  }
}
