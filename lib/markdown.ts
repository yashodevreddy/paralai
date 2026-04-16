/**
 * Strip common markdown tokens so LLM responses render as clean plain text
 * in chat bubbles (where we don't want a full markdown renderer adding weight).
 * Not exhaustive — covers the patterns Claude actually emits in short replies:
 * bold, italic, ATX headings, inline code, and links.
 */
export function stripMarkdown(text: string): string {
  return text
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/^#{1,6}\s*/gm, "")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1");
}
