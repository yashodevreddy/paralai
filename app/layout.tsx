import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://paralai.in"),
  title: {
    default: "ParaLAI — AI-Powered Legal Drafting for Indian Lawyers",
    template: "%s · ParaLAI",
  },
  description: "Draft legal documents in minutes. AI-powered review, generation, and editing grounded in Indian law. Built for solo practitioners and small firms.",
  keywords: ["legal AI", "Indian law", "contract review", "legal drafting", "document generation", "NDA", "BNS", "BNSS"],
  authors: [{ name: "ParaLAI" }],
  openGraph: {
    title: "ParaLAI — AI-Powered Legal Drafting for Indian Lawyers",
    description: "Draft legal documents in minutes. AI-powered review, generation, and editing grounded in Indian law.",
    type: "website",
    locale: "en_IN",
    siteName: "ParaLAI",
  },
  twitter: {
    card: "summary_large_image",
    title: "ParaLAI — AI-Powered Legal Drafting for Indian Lawyers",
    description: "Draft legal documents in minutes. AI-powered review, generation, and editing grounded in Indian law.",
  },
  other: {
    "theme-color": "#d97706",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} min-h-screen bg-stone-50 dark:bg-zinc-950`}>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
