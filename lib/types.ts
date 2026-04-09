export interface Party {
  party1: string;
  party2: string;
}

export interface RiskFlag {
  severity: "HIGH" | "MEDIUM" | "LOW";
  clause: string;
  issue: string;
  recommendation: string;
}

export interface ExtractedContext {
  documentType: string;
  parties: Party;
  jurisdiction: string;
  governingLaw: string;
  effectiveDate: string;
  summary: string;
}

export interface Document {
  id: string;
  fileName: string;
  filePath: string;
  originalText: string;
  currentText: string;
  documentType: string;
  parties: Party;
  jurisdiction: string;
  governingLaw: string;
  effectiveDate: string;
  summary: string;
  riskLevel: "HIGH" | "MEDIUM" | "LOW" | "";
  riskFlags: RiskFlag[];
  extractedContext: ExtractedContext;
  createdAt: string;
  updatedAt: string;
}

export interface Template {
  id: string;
  title: string;
  category: string;
  jurisdiction: string;
  filePath: string;
  originalText: string;
  variables: string[];
  variableSchema: VariableField[];
  version: number;
  scope: "firm" | "personal";
  createdAt: string;
}

export interface VariableField {
  key: string;
  label: string;
  type: "text" | "date" | "number";
}

export interface Message {
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

export interface Conversation {
  id: string;
  documentId: string;
  messages: Message[];
}

export type GenerationPath = "A" | "B";

export interface ChangeItem {
  clause: string;
  original: string;
  modified: string;
  description: string;
}

export const DEFAULT_USER = {
  id: "user-1",
  name: "Advocate Sharma",
  firmId: "firm-1",
  firmName: "Sharma and Associates",
};

export const DEFAULT_CATEGORIES = [
  "NDA",
  "Employment Agreement",
  "Shareholder Agreement",
  "Service Agreement",
  "Lease Agreement",
  "Power of Attorney",
  "Partnership Deed",
  "Other",
];
