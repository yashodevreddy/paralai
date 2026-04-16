import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your ParaLAI workspace — documents, templates, and quick actions.",
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return children;
}
