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

const generatePathAById = z.object({
  generationPath: z.literal("A"),
  templateId: z.string().uuid("templateId must be a valid UUID"),
  variables: z.record(z.string(), z.string()).optional(),
});

const generatePathAInline = z.object({
  generationPath: z.literal("A"),
  templateText: z.string().min(1, "templateText is required").max(500000),
  templateCategory: z.string().min(1).max(100),
  templateTitle: z.string().min(1).max(500),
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

export const generateSchema = z.union([generatePathAById, generatePathAInline, generatePathB]);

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

export const accountUpdateSchema = z.object({
  name: z.string().trim().min(1, "name is required").max(120, "name too long"),
  firmName: z.string().trim().max(120, "firm name too long").optional(),
});

export const templateSaveSchema = z.object({
  title: z.string().min(1, "title is required").max(500),
  category: z.string().min(1, "category is required").max(100),
  jurisdiction: z.string().min(1).max(100).default("India"),
  originalText: z.string().min(1, "originalText is required").max(500000),
  variables: z.array(z.string()),
  variableSchema: z.array(
    z.object({
      key: z.string(),
      label: z.string(),
      type: z.enum(["text", "date", "number"]),
    })
  ),
});

// Fields accompanying a multipart/form-data template upload. The file itself is
// validated separately via validateFile(); this covers everything else that
// ships alongside in the FormData body.
export const templateUploadFieldsSchema = z.object({
  title: z.string().trim().max(500).optional().default(""),
  category: z.string().trim().min(1).max(100).default("Other"),
  jurisdiction: z.string().trim().min(1).max(100).default("India"),
  scope: z.enum(["firm", "personal"]).default("firm"),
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
