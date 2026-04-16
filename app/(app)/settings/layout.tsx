import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Settings",
  description: "Manage your ParaLAI profile, password, and account.",
};

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
