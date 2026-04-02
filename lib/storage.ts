import fs from "fs";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import { Document, Template, Conversation } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DOCUMENTS_FILE = path.join(DATA_DIR, "documents.json");
const TEMPLATES_FILE = path.join(DATA_DIR, "templates.json");
const CONVERSATIONS_FILE = path.join(DATA_DIR, "conversations.json");

function readJsonFile<T>(filePath: string): T[] {
  try {
    const data = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(data) as T[];
  } catch {
    return [];
  }
}

function writeJsonFile<T>(filePath: string, data: T[]): void {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
}

// Documents
export function getDocuments(): Document[] {
  return readJsonFile<Document>(DOCUMENTS_FILE);
}

export function getDocument(id: string): Document | undefined {
  const docs = getDocuments();
  return docs.find((d) => d.id === id);
}

export function saveDocument(doc: Document): Document {
  const docs = getDocuments();
  const index = docs.findIndex((d) => d.id === doc.id);
  if (index >= 0) {
    docs[index] = { ...doc, updatedAt: new Date().toISOString() };
  } else {
    docs.push(doc);
  }
  writeJsonFile(DOCUMENTS_FILE, docs);
  return doc;
}

export function deleteDocument(id: string): void {
  const docs = getDocuments().filter((d) => d.id !== id);
  writeJsonFile(DOCUMENTS_FILE, docs);
}

// Templates
export function getTemplates(): Template[] {
  return readJsonFile<Template>(TEMPLATES_FILE);
}

export function getTemplate(id: string): Template | undefined {
  const templates = getTemplates();
  return templates.find((t) => t.id === id);
}

export function saveTemplate(template: Template): Template {
  const templates = getTemplates();
  const index = templates.findIndex((t) => t.id === template.id);
  if (index >= 0) {
    templates[index] = template;
  } else {
    templates.push(template);
  }
  writeJsonFile(TEMPLATES_FILE, templates);
  return template;
}

// Conversations
export function getConversation(documentId: string): Conversation | undefined {
  const convs = readJsonFile<Conversation>(CONVERSATIONS_FILE);
  return convs.find((c) => c.documentId === documentId);
}

export function saveConversation(conv: Conversation): Conversation {
  const convs = readJsonFile<Conversation>(CONVERSATIONS_FILE);
  const index = convs.findIndex((c) => c.id === conv.id);
  if (index >= 0) {
    convs[index] = conv;
  } else {
    convs.push(conv);
  }
  writeJsonFile(CONVERSATIONS_FILE, convs);
  return conv;
}

export function generateId(): string {
  return uuidv4();
}
