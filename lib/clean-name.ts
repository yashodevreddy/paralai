/** Strip all markdown formatting and artifacts from a display name */
export function cleanDisplayName(name: string): string {
  const clean = name
    .replace(/^\d{10,}-/, "")         // strip timestamp prefix
    .replace(/\*\*/g, "")             // bold markers
    .replace(/\*/g, "")               // italic markers
    .replace(/^#{1,6}\s*/gm, "")      // heading markers at line start
    .replace(/#/g, "")                 // stray # symbols
    .replace(/_/g, " ")                // underscores to spaces
    .replace(/`/g, "")                // backticks
    .replace(/\|/g, "")               // pipe characters
    .replace(/-{3,}/g, "")            // horizontal rules
    .replace(/--/g, "")               // double dashes
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1") // markdown links
    .replace(/\.[^.]+$/, "")          // file extension
    .replace(/\s{2,}/g, " ")          // collapse whitespace
    .trim();
  return clean || name;
}
