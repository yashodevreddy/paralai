import type { Metadata } from "next";
import { Newsreader, JetBrains_Mono } from "next/font/google";
import { GeistSans } from "geist/font/sans";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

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
    "theme-color": "#6B1D1D",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${newsreader.variable} ${GeistSans.variable} ${jetbrainsMono.variable}`}
      style={{ "--font-body": "var(--font-geist-sans)" } as React.CSSProperties}
    >
      <body className="min-h-screen antialiased">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
