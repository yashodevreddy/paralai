"use client";

import { useState, useEffect } from "react";
import { Search, Upload, Loader2, Plus, Building2, User, Library, BookOpen } from "lucide-react";
import EmptyState from "@/components/empty-state";
import TemplateCard from "@/components/template-card";
import TemplateQuickUseModal from "@/components/template-quick-use-modal";
import BuiltInTemplateCard from "@/components/built-in-template-card";
import BuiltInQuickUseModal from "@/components/built-in-quick-use-modal";
import { Template, DEFAULT_CATEGORIES } from "@/lib/types";
import { BUILT_IN_TEMPLATES, BuiltInTemplate } from "@/lib/built-in-templates";

type ActiveTab = "my" | "built-in";

export default function TemplatesPage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("my");
  const [templates, setTemplates] = useState<Template[]>([]);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [scopeFilter, setScopeFilter] = useState<"all" | "firm" | "personal">("all");
  const [isUploading, setIsUploading] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadCategory, setUploadCategory] = useState("Other");
  const [uploadScope, setUploadScope] = useState<"firm" | "personal">("firm");
  const [customCategory, setCustomCategory] = useState("");
  const [showCustomCategory, setShowCustomCategory] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [quickUseTemplate, setQuickUseTemplate] = useState<Template | null>(null);
  const [builtInQuickUse, setBuiltInQuickUse] = useState<BuiltInTemplate | null>(null);
  const [forkingSlug, setForkingSlug] = useState<string | null>(null);

  useEffect(() => {
    const loadTemplates = async () => {
      try {
        const res = await fetch("/api/templates-list");
        if (res.ok) {
          const data = await res.json();
          setTemplates(data.templates || []);
        }
      } catch {
        // ignore
      }
    };
    loadTemplates();
  }, []);

  // Build category list: defaults + any custom ones from existing templates
  const allCategories = Array.from(
    new Set([...DEFAULT_CATEGORIES, ...templates.map((t) => t.category)])
  );

  const handleUpload = async () => {
    if (!uploadFile) return;
    setIsUploading(true);

    const finalCategory = showCustomCategory && customCategory.trim()
      ? customCategory.trim()
      : uploadCategory;

    try {
      const formData = new FormData();
      formData.append("file", uploadFile);
      formData.append("title", uploadTitle || uploadFile.name);
      formData.append("category", finalCategory);
      formData.append("jurisdiction", "India");
      formData.append("scope", uploadScope);

      const res = await fetch("/api/templates-upload", {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        setTemplates((prev) => [data.template, ...prev]);
        setShowUpload(false);
        setUploadTitle("");
        setUploadCategory("Other");
        setUploadScope("firm");
        setUploadFile(null);
        setCustomCategory("");
        setShowCustomCategory(false);
      } else {
        const data = await res.json();
        alert(data.error || "Upload failed");
      }
    } catch {
      alert("Upload failed");
    } finally {
      setIsUploading(false);
    }
  };

  const handleCustomize = async (template: BuiltInTemplate) => {
    setForkingSlug(template.slug);
    try {
      const res = await fetch("/api/templates-save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: template.title,
          category: template.category,
          jurisdiction: template.jurisdiction,
          originalText: template.originalText,
          variables: template.variables,
          variableSchema: template.variableSchema,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setTemplates((prev) => [data.template, ...prev]);
        setActiveTab("my");
      } else {
        const data = await res.json();
        alert(data.error || "Failed to customize template");
      }
    } catch {
      alert("Failed to customize template");
    } finally {
      setForkingSlug(null);
    }
  };

  const filtered = templates.filter((t) => {
    const matchesSearch =
      !search || t.title.toLowerCase().includes(search.toLowerCase());
    const matchesCategory =
      activeCategory === "All" || t.category === activeCategory;
    const matchesScope =
      scopeFilter === "all" || (t.scope || "firm") === scopeFilter;
    return matchesSearch && matchesCategory && matchesScope;
  });

  const filteredBuiltIn = BUILT_IN_TEMPLATES.filter((t) => {
    const matchesSearch =
      !search || t.title.toLowerCase().includes(search.toLowerCase());
    const matchesCategory =
      activeCategory === "All" || t.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="animate-in space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink-900 dark:text-ink-100">Template Library</h1>
          <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
            {activeTab === "my"
              ? `${templates.length} template${templates.length !== 1 ? "s" : ""} in your library`
              : `${BUILT_IN_TEMPLATES.length} built-in template${BUILT_IN_TEMPLATES.length !== 1 ? "s" : ""} available`}
          </p>
        </div>
        {activeTab === "my" && (
          <button
            onClick={() => setShowUpload(!showUpload)}
            className="btn-press flex items-center gap-2 rounded-lg bg-oxblood-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-oxblood-600"
          >
            <Upload className="h-4 w-4" />
            Upload
          </button>
        )}
      </div>

      {/* Tab Toggle */}
      <div className="flex rounded-xl border border-ink-200 dark:border-ink-800 bg-ink-50 dark:bg-ink-900/50 p-1">
        <button
          onClick={() => setActiveTab("my")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all ${
            activeTab === "my"
              ? "bg-white dark:bg-ink-800 text-ink-900 dark:text-ink-100 shadow-sm"
              : "text-ink-500 dark:text-ink-400 hover:text-ink-900 dark:hover:text-ink-200"
          }`}
        >
          <Library className="h-4 w-4" />
          My Templates
          {templates.length > 0 && (
            <span className={`rounded-full px-2 py-0.5 text-xs ${
              activeTab === "my"
                ? "bg-oxblood-700/10 text-oxblood-700 dark:bg-oxblood-500/15 dark:text-oxblood-400"
                : "bg-ink-200 dark:bg-ink-700 text-ink-500 dark:text-ink-400"
            }`}>
              {templates.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab("built-in")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all ${
            activeTab === "built-in"
              ? "bg-white dark:bg-ink-800 text-ink-900 dark:text-ink-100 shadow-sm"
              : "text-ink-500 dark:text-ink-400 hover:text-ink-900 dark:hover:text-ink-200"
          }`}
        >
          <BookOpen className="h-4 w-4" />
          Built-in Library
          <span className={`rounded-full px-2 py-0.5 text-xs ${
            activeTab === "built-in"
              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
              : "bg-ink-200 dark:bg-ink-700 text-ink-500 dark:text-ink-400"
          }`}>
            {BUILT_IN_TEMPLATES.length}
          </span>
        </button>
      </div>

      {/* Upload Form (My Templates tab only) */}
      {activeTab === "my" && showUpload && (
        <div className="animate-in rounded-r-4 border border-ink-200 dark:border-ink-800 bg-white dark:bg-ink-900 p-6 shadow-card">
          <h3 className="mb-4 text-sm font-semibold text-ink-900 dark:text-ink-100">Upload New Template</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-600 dark:text-ink-300">
                Template Name
              </label>
              <input
                type="text"
                value={uploadTitle}
                onChange={(e) => setUploadTitle(e.target.value)}
                placeholder="e.g., Standard NDA"
                className="w-full rounded-lg border border-ink-300 dark:border-ink-700 px-3 py-2 text-sm text-ink-900 dark:text-ink-100 focus:border-oxblood-700 focus:outline-none focus:ring-1 focus:ring-oxblood-700"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-600 dark:text-ink-300">
                Category
              </label>
              {showCustomCategory ? (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value)}
                    placeholder="e.g., Lease Agreement"
                    className="flex-1 rounded-lg border border-ink-300 dark:border-ink-700 px-3 py-2 text-sm text-ink-900 dark:text-ink-100 focus:border-oxblood-700 focus:outline-none"
                  />
                  <button
                    onClick={() => { setShowCustomCategory(false); setCustomCategory(""); }}
                    className="rounded-lg px-2 text-xs text-ink-500 dark:text-ink-400 hover:text-ink-900 dark:hover:text-ink-100"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <select
                    value={uploadCategory}
                    onChange={(e) => setUploadCategory(e.target.value)}
                    className="flex-1 rounded-lg border border-ink-300 dark:border-ink-700 px-3 py-2 text-sm text-ink-900 dark:text-ink-100 focus:border-oxblood-700 focus:outline-none"
                  >
                    {allCategories.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                  <button
                    onClick={() => setShowCustomCategory(true)}
                    className="flex items-center gap-1 rounded-lg border border-ink-300 dark:border-ink-700 px-2.5 py-2 text-xs text-ink-600 dark:text-ink-300 hover:bg-ink-50 dark:hover:bg-ink-800/60"
                  >
                    <Plus className="h-3 w-3" /> New
                  </button>
                </div>
              )}
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-600 dark:text-ink-300">
                Template File (DOCX or PDF)
              </label>
              <input
                type="file"
                accept=".pdf,.docx"
                onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                className="w-full rounded-lg border border-ink-300 dark:border-ink-700 px-3 py-2 text-sm text-ink-900 dark:text-ink-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-600 dark:text-ink-300">
                Scope
              </label>
              <div className="flex rounded-lg border border-ink-300 dark:border-ink-700 overflow-hidden">
                <button
                  onClick={() => setUploadScope("firm")}
                  className={`flex flex-1 items-center justify-center gap-1.5 px-3 py-2 text-sm transition-colors ${
                    uploadScope === "firm"
                      ? "bg-oxblood-700 text-white"
                      : "text-ink-600 dark:text-ink-300 hover:bg-ink-50 dark:hover:bg-ink-800/60"
                  }`}
                >
                  <Building2 className="h-3.5 w-3.5" /> Firm
                </button>
                <button
                  onClick={() => setUploadScope("personal")}
                  className={`flex flex-1 items-center justify-center gap-1.5 px-3 py-2 text-sm transition-colors ${
                    uploadScope === "personal"
                      ? "bg-oxblood-700 text-white"
                      : "text-ink-600 dark:text-ink-300 hover:bg-ink-50 dark:hover:bg-ink-800/60"
                  }`}
                >
                  <User className="h-3.5 w-3.5" /> Personal
                </button>
              </div>
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <button
              onClick={handleUpload}
              disabled={!uploadFile || isUploading}
              className="flex items-center gap-2 rounded-lg bg-oxblood-700 px-4 py-2 text-sm font-semibold text-white hover:bg-oxblood-700/90 disabled:opacity-50"
            >
              {isUploading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Upload className="h-4 w-4" />
              )}
              Upload
            </button>
            <button
              onClick={() => setShowUpload(false)}
              className="rounded-lg bg-ink-200 dark:bg-ink-700 px-4 py-2 text-sm text-ink-600 dark:text-ink-300 hover:bg-ink-300 dark:hover:bg-ink-700"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Category Tabs + Search row */}
      <div className="space-y-3">
        {/* Category tabs */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1">
          <button
            onClick={() => setActiveCategory("All")}
            className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              activeCategory === "All"
                ? "bg-ink-900 text-white"
                : "text-ink-500 dark:text-ink-400 hover:bg-ink-100 dark:hover:bg-ink-800 hover:text-ink-900 dark:hover:text-ink-100"
            }`}
          >
            All
          </button>
          {allCategories.map((cat) => {
            const count = activeTab === "my"
              ? templates.filter((t) => t.category === cat).length
              : BUILT_IN_TEMPLATES.filter((t) => t.category === cat).length;
            if (count === 0 && !DEFAULT_CATEGORIES.includes(cat)) return null;
            return (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  activeCategory === cat
                    ? "bg-ink-900 text-white"
                    : "text-ink-500 dark:text-ink-400 hover:bg-ink-100 dark:hover:bg-ink-800 hover:text-ink-900 dark:hover:text-ink-100"
                }`}
              >
                {cat}
                {count > 0 && (
                  <span className={`ml-1.5 text-xs ${
                    activeCategory === cat ? "text-white/70" : "text-ink-400 dark:text-ink-500"
                  }`}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Search + scope */}
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400 dark:text-ink-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search templates..."
              className="w-full rounded-lg border border-ink-300 dark:border-ink-700 py-2 pl-10 pr-3 text-sm text-ink-900 dark:text-ink-100 placeholder-ink-400 dark:placeholder:text-ink-600 focus:border-oxblood-700 focus:outline-none"
            />
          </div>
          {activeTab === "my" && (
            <div className="flex rounded-lg border border-ink-300 dark:border-ink-700 overflow-hidden text-xs">
              {(["all", "firm", "personal"] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setScopeFilter(s)}
                  className={`px-3 py-2 font-medium transition-colors ${
                    scopeFilter === s
                      ? "bg-ink-900 text-white"
                      : "text-ink-500 dark:text-ink-400 hover:bg-ink-50 dark:hover:bg-ink-800/60"
                  }`}
                >
                  {s === "all" ? "All" : s === "firm" ? "Firm" : "Mine"}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Template Grid — My Templates */}
      {activeTab === "my" && (
        <>
          {filtered.length > 0 ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((tmpl) => (
                <TemplateCard
                  key={tmpl.id}
                  id={tmpl.id}
                  title={tmpl.title}
                  category={tmpl.category}
                  variableCount={tmpl.variables.length}
                  version={tmpl.version}
                  scope={tmpl.scope}
                  onQuickUse={() => setQuickUseTemplate(tmpl)}
                  onDelete={(deletedId) => setTemplates((prev) => prev.filter((t) => t.id !== deletedId))}
                />
              ))}
            </div>
          ) : templates.length === 0 ? (
            <EmptyState
              icon={Library}
              title="Your template library is empty"
              description="Upload your own templates or browse the Built-in Library to get started with pre-made Indian legal templates."
              actionLabel="Browse Built-in Library"
              onAction={() => setActiveTab("built-in")}
            />
          ) : (
            <EmptyState
              icon={Search}
              title="No templates match your filters"
              description="Try adjusting your search or category filter."
            />
          )}
        </>
      )}

      {/* Template Grid — Built-in Library */}
      {activeTab === "built-in" && (
        <>
          {filteredBuiltIn.length > 0 ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filteredBuiltIn.map((tmpl) => (
                <BuiltInTemplateCard
                  key={tmpl.slug}
                  template={tmpl}
                  onQuickUse={() => setBuiltInQuickUse(tmpl)}
                  onCustomize={() => handleCustomize(tmpl)}
                  isForking={forkingSlug === tmpl.slug}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Search}
              title="No built-in templates match your filters"
              description="Try adjusting your search or category filter."
            />
          )}
        </>
      )}

      {/* Quick Use Modals */}
      {quickUseTemplate && (
        <TemplateQuickUseModal
          template={quickUseTemplate}
          onClose={() => setQuickUseTemplate(null)}
        />
      )}
      {builtInQuickUse && (
        <BuiltInQuickUseModal
          template={builtInQuickUse}
          onClose={() => setBuiltInQuickUse(null)}
        />
      )}
    </div>
  );
}
