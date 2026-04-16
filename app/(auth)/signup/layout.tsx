import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create account",
  description: "Create your ParaLAI account and start drafting legal documents in minutes.",
};

export default function SignupLayout({ children }: { children: React.ReactNode }) {
  return children;
}
