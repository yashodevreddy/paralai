import { NextRequest, NextResponse } from "next/server";
import { writeFileSync } from "fs";
import path from "path";
import { extractText } from "@/lib/extract-text";
import { saveTemplate, getTemplates, generateId } from "@/lib/storage";
import { Template } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const title = formData.get("title") as string;
    const category = formData.get("category") as string || "Other";
    const jurisdiction = formData.get("jurisdiction") as string || "India";

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const ext = path.extname(file.name).toLowerCase();
    if (ext !== ".pdf" && ext !== ".docx") {
      return NextResponse.json(
        { error: "Only PDF and DOCX files are supported" },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const fileName = `template-${Date.now()}-${file.name}`;
    const filePath = path.join(process.cwd(), "uploads", fileName);
    writeFileSync(filePath, buffer);

    const text = await extractText(buffer, ext);

    // Auto-detect {{variables}}
    const variableMatches = text.match(/\{\{([^}]+)\}\}/g) || [];
    const variables = Array.from(new Set(variableMatches.map((v: string) => v.replace(/\{\{|\}\}/g, "").trim())));
    const variableSchema = variables.map((v) => ({
      key: v,
      label: v.replace(/_/g, " ").replace(/\b\w/g, (c: string) => c.toUpperCase()),
      type: v.toLowerCase().includes("date") ? "date" as const : "text" as const,
    }));

    // Check for existing template with same title to increment version
    const existingTemplates = getTemplates();
    const existing = existingTemplates.find(
      (t) => t.title.toLowerCase() === (title || file.name).toLowerCase()
    );
    const version = existing ? existing.version + 1 : 1;

    const template: Template = {
      id: generateId(),
      title: title || file.name.replace(/\.[^.]+$/, ""),
      category: category as Template["category"],
      jurisdiction,
      filePath,
      originalText: text,
      variables,
      variableSchema,
      version,
      createdAt: new Date().toISOString(),
    };

    saveTemplate(template);

    return NextResponse.json({ template });
  } catch (error) {
    console.error("Template upload error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Upload failed" },
      { status: 500 }
    );
  }
}
