import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Generate",
  description: "Draft new legal documents from a plain-English description — grounded in Indian law.",
};

export default function GenerateLayout({ children }: { children: React.ReactNode }) {
  return children;
}
