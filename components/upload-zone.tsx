"use client";

import { useState, useCallback } from "react";
import { Upload, FileText, Loader2 } from "lucide-react";

interface UploadZoneProps {
  onUploadComplete: (result: { document: Record<string, unknown> }) => void;
  apiEndpoint?: string;
  accept?: string;
  label?: string;
}

export default function UploadZone({
  onUploadComplete,
  apiEndpoint = "/api/extract",
  accept = ".pdf,.docx",
  label = "Upload a legal document",
}: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");

  const handleFile = useCallback(
    async (file: File) => {
      const ext = file.name.split(".").pop()?.toLowerCase();
      if (ext !== "pdf" && ext !== "docx") {
        setError("Only PDF and DOCX files are supported");
        return;
      }

      setFileName(file.name);
      setError("");
      setIsUploading(true);

      try {
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch(apiEndpoint, {
          method: "POST",
          body: formData,
        });

        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || "Upload failed");
        }

        const data = await res.json();
        onUploadComplete(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Upload failed");
      } finally {
        setIsUploading(false);
      }
    },
    [apiEndpoint, onUploadComplete]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      className={`relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-10 transition-all duration-200 ${
        isDragging
          ? "border-accent bg-accent-light/30 shadow-md dark:bg-amber-500/10"
          : "border-stone-300 bg-white hover:border-accent/40 hover:bg-stone-50 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:border-amber-500/40 dark:hover:bg-zinc-800/50"
      }`}
    >
      {isUploading ? (
        <div className="flex flex-col items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-light dark:bg-amber-500/15">
            <Loader2 className="h-7 w-7 animate-spin text-accent dark:text-amber-400" />
          </div>
          <p className="text-sm text-slate-600 dark:text-zinc-400">
            Extracting and analyzing <span className="font-medium text-navy dark:text-zinc-100">{fileName}</span>...
          </p>
        </div>
      ) : (
        <>
          <input
            type="file"
            accept={accept}
            onChange={handleInputChange}
            className="absolute inset-0 cursor-pointer opacity-0"
          />
          {fileName && !error ? (
            <div className="flex flex-col items-center gap-2">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-light dark:bg-amber-500/15">
                <FileText className="h-7 w-7 text-accent dark:text-amber-400" />
              </div>
              <p className="text-sm font-medium text-navy dark:text-zinc-100">{fileName}</p>
              <p className="text-xs text-green-600 dark:text-green-400">Processing complete</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-stone-100 dark:bg-zinc-800">
                <Upload className="h-7 w-7 text-stone-400 dark:text-zinc-500" />
              </div>
              <div className="text-center">
                <p className="text-sm font-medium text-navy dark:text-zinc-100">{label}</p>
                <p className="mt-1 text-xs text-slate-500 dark:text-zinc-500">
                  Drag and drop or click to browse — PDF or DOCX only
                </p>
              </div>
            </div>
          )}
        </>
      )}
      {error && (
        <p className="mt-3 text-sm font-medium text-red-600 dark:text-red-400">{error}</p>
      )}
    </div>
  );
}
