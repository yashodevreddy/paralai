"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FileSearch, Library, FilePlus, ArrowRight, FileText, FolderOpen, Clock, Sparkles } from "lucide-react";
import DocumentCard from "@/components/document-card";
import { Document, Template } from "@/lib/types";
import { useAuth } from "@/components/auth-provider";

const modules = [
  {
    title: "Documents",
    description: "Upload, review, and manage your legal documents with AI-powered risk assessment",
    icon: FileSearch,
    href: "/review",
    color: "bg-blue-50 text-blue-600",
    accent: "bg-blue-500",
  },
  {
    title: "Template Library",
    description: "Manage reusable document templates with auto-detected variables",
    icon: Library,
    href: "/templates",
    color: "bg-purple-50 text-purple-600",
    accent: "bg-purple-500",
  },
  {
    title: "Generate Document",
    description: "Create legal documents from templates or plain English descriptions",
    icon: FilePlus,
    href: "/generate",
    color: "bg-oxblood-50 text-oxblood-600",
    accent: "bg-oxblood-500",
  },
];

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function Dashboard() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const { userProfile } = useAuth();

  useEffect(() => {
    const loadData = async () => {
      try {
        const [docsRes, tmplRes] = await Promise.all([
          fetch("/api/documents"),
          fetch("/api/templates-list"),
        ]);
        if (docsRes.ok) {
          const data = await docsRes.json();
          const docs = (data.documents || []) as Document[];
          docs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          setDocuments(docs);
        }
        if (tmplRes.ok) {
          const data = await tmplRes.json();
          setTemplates(data.templates || []);
        }
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const isNewUser = !loading && documents.length === 0 && templates.length === 0;

  return (
    <div className="animate-in space-y-6">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold text-ink-900 dark:text-ink-100">
          {getGreeting()}, {userProfile?.name || "Counsellor"}
        </h1>
        <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">{today}</p>
      </div>

      {/* Getting Started — new users */}
      {isNewUser && (
        <div className="rounded-r-4 border border-oxblood-700/20 dark:border-oxblood-500/30 bg-gradient-to-r from-oxblood-50/50 to-white dark:from-oxblood-500/10 dark:to-ink-900 p-6 shadow-card">
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-oxblood-700/10 dark:bg-oxblood-500/15">
              <Sparkles className="h-5 w-5 text-oxblood-700 dark:text-oxblood-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-ink-900 dark:text-ink-100">Welcome to ParaLAI</h2>
              <p className="mt-1 text-sm text-ink-600 dark:text-ink-300">Get started in three simple steps:</p>
              <ol className="mt-3 space-y-2 text-sm text-ink-600 dark:text-ink-300">
                <li className="flex items-center gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-oxblood-700 text-xs font-bold text-white">1</span>
                  <span><strong>Upload a document</strong> to the Documents module for AI risk analysis</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-oxblood-700 text-xs font-bold text-white">2</span>
                  <span><strong>Save templates</strong> of your standard documents for quick reuse</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-oxblood-700 text-xs font-bold text-white">3</span>
                  <span><strong>Generate new documents</strong> from plain English descriptions</span>
                </li>
              </ol>
            </div>
          </div>
        </div>
      )}

      {/* Stats */}
      {!isNewUser && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex items-center gap-4 rounded-r-4 border border-ink-200 dark:border-ink-800 bg-gradient-to-br from-blue-50/50 to-white dark:from-blue-500/10 dark:to-ink-900 p-5 shadow-card">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-ink-900 dark:text-ink-100">{documents.length}</p>
              <p className="text-xs text-ink-500 dark:text-ink-400">Documents</p>
            </div>
          </div>
          <div className="flex items-center gap-4 rounded-r-4 border border-ink-200 dark:border-ink-800 bg-gradient-to-br from-purple-50/50 to-white dark:from-purple-500/10 dark:to-ink-900 p-5 shadow-card">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-100 dark:bg-purple-500/15 text-purple-600 dark:text-purple-400">
              <FolderOpen className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-ink-900 dark:text-ink-100">{templates.length}</p>
              <p className="text-xs text-ink-500 dark:text-ink-400">Templates</p>
            </div>
          </div>
          <div className="flex items-center gap-4 rounded-r-4 border border-ink-200 dark:border-ink-800 bg-gradient-to-br from-oxblood-50/50 to-white dark:from-oxblood-500/10 dark:to-ink-900 p-5 shadow-card">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-oxblood-100 dark:bg-oxblood-500/15 text-oxblood-600 dark:text-oxblood-400">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-ink-900 dark:text-ink-100">
                {documents.length > 0
                  ? new Date(documents[0].createdAt).toLocaleDateString("en-IN", { month: "short", day: "numeric" })
                  : "---"}
              </p>
              <p className="text-xs text-ink-500 dark:text-ink-400">Last Activity</p>
            </div>
          </div>
        </div>
      )}

      {/* Skeleton loading */}
      {loading && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-r-4 border border-ink-200 dark:border-ink-800 bg-white dark:bg-ink-900 p-5 shadow-card">
              <div className="flex items-center gap-4">
                <div className="h-11 w-11 animate-pulse rounded-xl bg-ink-100 dark:bg-ink-800" />
                <div className="space-y-2">
                  <div className="h-6 w-12 animate-pulse rounded bg-ink-100 dark:bg-ink-800" />
                  <div className="h-3 w-16 animate-pulse rounded bg-ink-100 dark:bg-ink-800" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Module Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {modules.map((mod) => {
          const Icon = mod.icon;
          return (
            <Link key={mod.href} href={mod.href}>
              <div className="group flex h-full flex-col overflow-hidden rounded-r-4 border border-ink-200 dark:border-ink-800 bg-white dark:bg-ink-900 shadow-card transition-all duration-200 hover:shadow-card-hover hover:border-ink-300 dark:hover:border-ink-700"
                style={{ transform: "translateY(0)", transition: "transform 0.2s, box-shadow 0.2s" }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = "translateY(0)"; }}
              >
                {/* Top accent bar */}
                <div className={`h-1 ${mod.accent}`} />
                <div className="flex flex-1 flex-col p-6">
                  <div
                    className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl ${mod.color}`}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-semibold text-ink-900 dark:text-ink-100">{mod.title}</h3>
                  <p className="mt-1 flex-1 text-sm text-ink-500 dark:text-ink-400">
                    {mod.description}
                  </p>
                  <div className="mt-4 flex items-center gap-1 text-sm font-semibold text-oxblood-700 dark:text-oxblood-400">
                    Get started
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Recent Documents */}
      {documents.length > 0 && (
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-ink-900 dark:text-ink-100">Recent Documents</h2>
            <Link
              href="/review"
              className="text-sm font-medium text-oxblood-700 dark:text-oxblood-400 hover:underline"
            >
              View all
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {documents.slice(0, 6).map((doc) => (
              <DocumentCard
                key={doc.id}
                id={doc.id}
                fileName={doc.fileName}
                documentType={doc.documentType}
                riskLevel={doc.riskLevel}
                createdAt={doc.createdAt}
                onDelete={(deletedId) => setDocuments((prev) => prev.filter((d) => d.id !== deletedId))}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
