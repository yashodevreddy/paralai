import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Templates",
  description: "Browse built-in templates or customize your own for repeat legal drafting.",
};

export default function TemplatesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
