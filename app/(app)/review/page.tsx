"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import UploadZone from "@/components/upload-zone";
import DocumentCard from "@/components/document-card";
import { FileSearch } from "lucide-react";
import EmptyState from "@/components/empty-state";
import { Document } from "@/lib/types";

export default function ReviewPage() {
  const router = useRouter();
  const [documents, setDocuments] = useState<Document[]>([]);

  useEffect(() => {
    const loadDocs = async () => {
      try {
        const res = await fetch("/api/documents");
        if (res.ok) {
          const data = await res.json();
          const docs = (data.documents || []) as Document[];
          docs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          setDocuments(docs);
        }
      } catch {
        // ignore
      }
    };
    loadDocs();
  }, []);

  const handleUploadComplete = (result: { document: Record<string, unknown> }) => {
    const doc = result.document as unknown as Document;
    router.push(`/review/${doc.id}`);
  };

  return (
    <div className="animate-in space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink-900 dark:text-ink-100">Documents</h1>
        <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
          Upload, review, and manage your legal documents
        </p>
      </div>

      <UploadZone onUploadComplete={handleUploadComplete} />

      {documents.length > 0 ? (
        <div>
          <h2 className="mb-3 text-lg font-semibold text-ink-900 dark:text-ink-100">
            All Documents
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {documents.map((doc) => (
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
      ) : (
        <EmptyState
          icon={FileSearch}
          title="No documents reviewed yet"
          description="Upload your first legal document above to get started with AI-powered risk analysis."
        />
      )}
    </div>
  );
}
