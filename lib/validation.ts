import { z } from "zod";
import { NextResponse } from "next/server";

// --- Shared field schemas ---

const documentIdSchema = z.string().uuid("documentId must be a valid UUID");
const templateIdSchema = z.string().uuid("templateId must be a valid UUID");

// --- Route schemas ---

export const analyseSchema = z.object({
  documentId: documentIdSchema,
});

export const chatSchema = z.object({
  documentId: documentIdSchema,
  message: z.string().min(1, "message is required").max(10000, "message too long"),
});

export const documentDeleteSchema = z.object({
  documentId: documentIdSchema,
});

export const editSchema = z.object({
  documentId: documentIdSchema,
  instructions: z.string().min(1, "instructions are required").max(10000, "instructions too long"),
});

export const exportSchema = z.object({
  documentId: documentIdSchema,
  format: z.enum(["docx", "pdf"], "format must be 'docx' or 'pdf'"),
});

const generatePathA = z.object({
  generationPath: z.literal("A"),
  templateId: z.string().uuid("templateId must be a valid UUID"),
  variables: z.record(z.string(), z.string()).optional(),
});

const generatePathB = z.object({
  generationPath: z.literal("B"),
  description: z.string().min(1, "description is required for Path B").max(50000),
  prefilledContext: z.object({
    documentType: z.string().optional(),
    parties: z.object({
      party1: z.string().optional(),
      party2: z.string().optional(),
    }).optional(),
    jurisdiction: z.string().optional(),
    governingLaw: z.string().optional(),
    effectiveDate: z.string().optional(),
  }).optional(),
});

export const generateSchema = z.union([generatePathA, generatePathB]);

export const generateChatSchema = z.object({
  messages: z.array(
    z.object({
      role: z.enum(["user", "assistant"]),
      content: z.string().min(1),
    })
  ).min(1, "at least one message is required"),
});

export const renameSchema = z.object({
  documentId: documentIdSchema,
  newName: z.string().min(1, "newName is required").max(200, "name too long"),
});

export const templateDeleteSchema = z.object({
  templateId: templateIdSchema,
});

// --- File upload constants ---

export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
export const ALLOWED_EXTENSIONS = [".pdf", ".docx"];
export const ALLOWED_MIME_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

// --- Validation helper ---

export function validateBody<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): { success: true; data: T } | { success: false; response: NextResponse } {
  const result = schema.safeParse(data);
  if (!result.success) {
    const errors = result.error.issues.map((i) => i.message).join(", ");
    return {
      success: false,
      response: NextResponse.json({ error: errors }, { status: 400 }),
    };
  }
  return { success: true, data: result.data };
}

export function validateFile(file: File | null): { success: true } | { success: false; response: NextResponse } {
  if (!file) {
    return {
      success: false,
      response: NextResponse.json({ error: "No file provided" }, { status: 400 }),
    };
  }

  if (file.size > MAX_FILE_SIZE) {
    return {
      success: false,
      response: NextResponse.json({ error: "File too large (max 10MB)" }, { status: 400 }),
    };
  }

  const ext = file.name.toLowerCase().split(".").pop();
  if (!ext || !ALLOWED_EXTENSIONS.includes(`.${ext}`)) {
    return {
      success: false,
      response: NextResponse.json({ error: "Only PDF and DOCX files are supported" }, { status: 400 }),
    };
  }

  if (file.type && !ALLOWED_MIME_TYPES.includes(file.type)) {
    return {
      success: false,
      response: NextResponse.json({ error: "Invalid file type" }, { status: 400 }),
    };
  }

  return { success: true };
}
