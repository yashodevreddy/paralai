import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Documents",
  description: "Upload, review, and manage your legal documents with AI-powered risk analysis.",
};

export default function ReviewLayout({ children }: { children: React.ReactNode }) {
  return children;
}
