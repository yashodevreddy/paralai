/** Convert legal document markdown text to styled HTML */
export function markdownToHtml(text: string): string {
  return text
    .split("\n")
    .map((line) => {
      const trimmed = line.trim();

      // Horizontal rules
      if (/^-{3,}$/.test(trimmed) || /^\*{3,}$/.test(trimmed)) {
        return '<hr class="my-3 border-gray-200" />';
      }

      // Empty lines
      if (!trimmed) {
        return '<div class="h-3"></div>';
      }

      // Markdown headings
      if (trimmed.startsWith("### ")) {
        const content = processInlineBold(trimmed.slice(4));
        return `<h3 class="text-base font-bold text-navy mt-4 mb-1">${content}</h3>`;
      }
      if (trimmed.startsWith("## ")) {
        const content = processInlineBold(trimmed.slice(3));
        return `<h2 class="text-lg font-bold text-navy mt-5 mb-2">${content}</h2>`;
      }
      if (trimmed.startsWith("# ")) {
        const content = processInlineBold(trimmed.slice(2));
        return `<h1 class="text-xl font-bold text-navy mt-5 mb-2 text-center">${content}</h1>`;
      }

      // ALL CAPS headings
      if (
        trimmed.length >= 4 &&
        trimmed === trimmed.toUpperCase() &&
        /[A-Z]{4}/.test(trimmed)
      ) {
        return `<h2 class="text-base font-bold text-navy mt-5 mb-2">${trimmed}</h2>`;
      }

      // Numbered clause headings like "1. PURPOSE"
      if (/^\d+\.\s+[A-Z]/.test(trimmed) && trimmed.length < 80) {
        const content = processInlineBold(trimmed);
        return `<h3 class="text-base font-bold text-navy mt-4 mb-1">${content}</h3>`;
      }

      // Sub-clauses
      if (/^[a-z]\.\s/.test(trimmed) || /^\([a-z]+\)\s/.test(trimmed) || /^\([ivx]+\)\s/.test(trimmed)) {
        const content = processInlineBold(trimmed);
        return `<p class="pl-8 my-0.5 text-gray-800 leading-relaxed">${content}</p>`;
      }

      // Regular paragraph with inline bold
      const content = processInlineBold(trimmed);
      return `<p class="my-0.5 text-gray-800 leading-relaxed">${content}</p>`;
    })
    .join("\n");
}

function processInlineBold(text: string): string {
  let safe = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  safe = safe.replace(/\*\*([^*]+)\*\*/g, '<strong class="font-semibold">$1</strong>');

  safe = safe.replace(
    /\[ASSUMED:\s*([^\]]+)\]/g,
    '<span class="bg-amber-100 text-amber-800 px-1 rounded text-xs font-mono">[ASSUMED: $1]</span>'
  );

  safe = safe.replace(
    /\[REQUIRED:\s*([^\]]+)\]/g,
    '<span class="bg-blue-100 text-blue-800 px-1 rounded text-xs font-mono">[REQUIRED: $1]</span>'
  );

  // Highlight {{variable}} placeholders in templates
  safe = safe.replace(
    /\{\{([^}]+)\}\}/g,
    '<span class="bg-accent/10 text-accent px-1 rounded text-xs font-mono">{{$1}}</span>'
  );

  return safe;
}
