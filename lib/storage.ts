import { supabase } from "./supabase/server";
import { v4 as uuidv4 } from "uuid";
import { Document, Template, Conversation } from "./types";
import { logger } from "./logger";

// --- Helper: map DB row to app types ---

function rowToDocument(row: Record<string, unknown>): Document {
  const parties = (row.parties as { party1?: string; party2?: string }) || {};
  return {
    id: row.id as string,
    fileName: row.file_name as string,
    filePath: (row.file_path as string) || "",
    originalText: row.original_text as string,
    currentText: row.current_text as string,
    documentType: (row.document_type as string) || "",
    parties: { party1: parties.party1 || "", party2: parties.party2 || "" },
    jurisdiction: (row.jurisdiction as string) || "India",
    governingLaw: (row.governing_law as string) || "",
    effectiveDate: (row.effective_date as string) || "",
    summary: (row.summary as string) || "",
    riskLevel: (row.risk_level as Document["riskLevel"]) || "",
    riskFlags: (row.risk_flags as Document["riskFlags"]) || [],
    extractedContext: (row.extracted_context as Document["extractedContext"]) || {
      documentType: "", parties: { party1: "", party2: "" },
      jurisdiction: "India", governingLaw: "", effectiveDate: "", summary: "",
    },
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}

function rowToTemplate(row: Record<string, unknown>): Template {
  return {
    id: row.id as string,
    title: row.title as string,
    category: (row.category as string) || "Other",
    jurisdiction: (row.jurisdiction as string) || "India",
    filePath: (row.file_path as string) || "",
    originalText: row.original_text as string,
    variables: (row.variables as string[]) || [],
    variableSchema: (row.variable_schema as Template["variableSchema"]) || [],
    version: (row.version as number) || 1,
    scope: (row.scope as "firm" | "personal") || "personal",
    createdAt: row.created_at as string,
  };
}

function rowToConversation(row: Record<string, unknown>): Conversation {
  return {
    id: row.id as string,
    documentId: row.document_id as string,
    messages: (row.messages as Conversation["messages"]) || [],
  };
}

// --- Documents ---

export async function getDocuments(userId: string): Promise<Document[]> {
  const { data, error } = await supabase
    .from("documents")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    logger.error({ err: error, userId }, "Load documents failed");
    return [];
  }
  return (data || []).map(rowToDocument);
}

export async function getDocument(id: string, userId: string): Promise<Document | undefined> {
  const { data, error } = await supabase
    .from("documents")
    .select("*")
    .eq("id", id)
    .eq("user_id", userId)
    .single();

  if (error || !data) return undefined;
  return rowToDocument(data);
}

export async function saveDocument(doc: Document, userId: string): Promise<Document> {
  const row = {
    id: doc.id,
    user_id: userId,
    file_name: doc.fileName,
    file_path: doc.filePath,
    original_text: doc.originalText,
    current_text: doc.currentText,
    document_type: doc.documentType,
    parties: doc.parties,
    jurisdiction: doc.jurisdiction,
    governing_law: doc.governingLaw,
    effective_date: doc.effectiveDate,
    summary: doc.summary,
    risk_level: doc.riskLevel,
    risk_flags: doc.riskFlags,
    extracted_context: doc.extractedContext,
    created_at: doc.createdAt,
    updated_at: new Date().toISOString(),
  };

  const { error } = await supabase
    .from("documents")
    .upsert(row, { onConflict: "id" });

  if (error) logger.error({ err: error, userId, docId: doc.id }, "Save document failed");
  return doc;
}

export async function deleteDocument(id: string, userId: string): Promise<void> {
  const { error } = await supabase.from("documents").delete().eq("id", id).eq("user_id", userId);
  if (error) logger.error({ err: error, userId, docId: id }, "Delete document failed");
}

// --- Templates ---

export async function getTemplates(userId: string): Promise<Template[]> {
  const { data, error } = await supabase
    .from("templates")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    logger.error({ err: error, userId }, "Load templates failed");
    return [];
  }
  return (data || []).map(rowToTemplate);
}

export async function getTemplate(id: string, userId: string): Promise<Template | undefined> {
  const { data, error } = await supabase
    .from("templates")
    .select("*")
    .eq("id", id)
    .eq("user_id", userId)
    .single();

  if (error || !data) return undefined;
  return rowToTemplate(data);
}

export async function saveTemplate(template: Template, userId: string): Promise<Template> {
  const row = {
    id: template.id,
    user_id: userId,
    title: template.title,
    category: template.category,
    jurisdiction: template.jurisdiction,
    file_path: template.filePath,
    original_text: template.originalText,
    variables: template.variables,
    variable_schema: template.variableSchema,
    version: template.version,
    scope: template.scope,
    created_at: template.createdAt,
  };

  const { error } = await supabase
    .from("templates")
    .upsert(row, { onConflict: "id" });

  if (error) logger.error({ err: error, userId, templateId: template.id }, "Save template failed");
  return template;
}

export async function deleteTemplate(id: string, userId: string): Promise<void> {
  const { error } = await supabase.from("templates").delete().eq("id", id).eq("user_id", userId);
  if (error) logger.error({ err: error, userId, templateId: id }, "Delete template failed");
}

// --- Conversations ---

export async function getConversation(documentId: string, userId: string): Promise<Conversation | undefined> {
  const { data, error } = await supabase
    .from("conversations")
    .select("*")
    .eq("document_id", documentId)
    .eq("user_id", userId)
    .single();

  if (error || !data) return undefined;
  return rowToConversation(data);
}

export async function saveConversation(conv: Conversation, userId: string): Promise<Conversation> {
  const row = {
    id: conv.id,
    user_id: userId,
    document_id: conv.documentId,
    messages: conv.messages,
    updated_at: new Date().toISOString(),
  };

  const { error } = await supabase
    .from("conversations")
    .upsert(row, { onConflict: "id" });

  if (error) logger.error({ err: error, userId, convId: conv.id }, "Save conversation failed");
  return conv;
}

export function generateId(): string {
  return uuidv4();
}
