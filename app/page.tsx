"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FileSearch, Library, FilePlus, ArrowRight } from "lucide-react";
import DocumentCard from "@/components/document-card";
import TemplateCard from "@/components/template-card";
import { Document, Template, DEFAULT_USER } from "@/lib/types";

const modules = [
  {
    title: "Review Document",
    description: "Upload and analyse legal documents with AI-powered risk assessment",
    icon: FileSearch,
    href: "/review",
    color: "bg-blue-50 text-blue-600",
  },
  {
    title: "Template Library",
    description: "Manage reusable document templates with auto-detected variables",
    icon: Library,
    href: "/templates",
    color: "bg-purple-50 text-purple-600",
  },
  {
    title: "Generate Document",
    description: "Create legal documents from templates or plain English descriptions",
    icon: FilePlus,
    href: "/generate",
    color: "bg-green-50 text-green-600",
  },
];

export default function Dashboard() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);

  useEffect(() => {
    fetch("/api/extract?list=true")
      .catch(() => {});
    // Load documents and templates from API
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
        // Data files may not have API endpoints yet, that's ok
      }
    };
    loadData();
  }, []);

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold text-navy">
          Welcome back, {DEFAULT_USER.name}
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          {DEFAULT_USER.firmName} — AI-powered legal document platform
        </p>
      </div>

      {/* Module Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {modules.map((mod) => {
          const Icon = mod.icon;
          return (
            <Link key={mod.href} href={mod.href}>
              <div className="group flex h-full flex-col rounded-xl border border-gray-200 bg-white p-6 transition-all hover:border-accent/30 hover:shadow-lg">
                <div
                  className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl ${mod.color}`}
                >
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-semibold text-navy">{mod.title}</h3>
                <p className="mt-1 flex-1 text-sm text-gray-500">
                  {mod.description}
                </p>
                <div className="mt-4 flex items-center gap-1 text-sm font-medium text-accent">
                  Get started
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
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
            <h2 className="text-lg font-semibold text-navy">Recent Documents</h2>
            <Link
              href="/review"
              className="text-sm text-accent hover:underline"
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

      {/* Recent Templates */}
      {templates.length > 0 && (
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-navy">Recent Templates</h2>
            <Link
              href="/templates"
              className="text-sm text-accent hover:underline"
            >
              View all
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {templates.slice(0, 6).map((tmpl) => (
              <TemplateCard
                key={tmpl.id}
                id={tmpl.id}
                title={tmpl.title}
                category={tmpl.category}
                variableCount={tmpl.variables.length}
                version={tmpl.version}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
