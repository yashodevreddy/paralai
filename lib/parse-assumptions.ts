export interface Assumption {
  id: number;
  marker: string;
  context: string;
  confirmed: boolean;
}

export interface RequiredInfo {
  id: number;
  field: string;
  context: string;
  confirmed: boolean;
}

export interface ParsedDocument {
  assumptions: Assumption[];
  requiredInfo: RequiredInfo[];
}

export function parseAssumptionsAndRequired(text: string): ParsedDocument {
  const assumptions: Assumption[] = [];
  const requiredInfo: RequiredInfo[] = [];
  const seenAssumptions = new Set<string>();
  const seenRequired = new Set<string>();

  // Find all [ASSUMED: ...] markers inline
  const assumedRegex = /\[ASSUMED:\s*([^\]]+)\]/gi;
  let match;
  let assumptionId = 1;

  while ((match = assumedRegex.exec(text)) !== null) {
    const marker = match[1].trim();
    if (seenAssumptions.has(marker.toLowerCase())) continue;
    seenAssumptions.add(marker.toLowerCase());

    // Get surrounding context (the line containing the marker)
    const lineStart = text.lastIndexOf("\n", match.index) + 1;
    const lineEnd = text.indexOf("\n", match.index);
    const context = text
      .slice(lineStart, lineEnd === -1 ? undefined : lineEnd)
      .replace(/\*\*/g, "")
      .trim();

    assumptions.push({
      id: assumptionId++,
      marker,
      context,
      confirmed: false,
    });
  }

  // Find all [REQUIRED: ...] markers inline
  const requiredRegex = /\[REQUIRED:\s*([^\]]+)\]/gi;
  let requiredId = 1;

  while ((match = requiredRegex.exec(text)) !== null) {
    const field = match[1].trim();
    if (seenRequired.has(field.toLowerCase())) continue;
    seenRequired.add(field.toLowerCase());

    const lineStart = text.lastIndexOf("\n", match.index) + 1;
    const lineEnd = text.indexOf("\n", match.index);
    const context = text
      .slice(lineStart, lineEnd === -1 ? undefined : lineEnd)
      .replace(/\*\*/g, "")
      .trim();

    requiredInfo.push({
      id: requiredId++,
      field,
      context,
      confirmed: false,
    });
  }

  return { assumptions, requiredInfo };
}

export function stripAssumptionSections(text: string): string {
  let clean = text;
  // Remove trailing summary sections if they exist
  clean = clean.replace(
    /\n---\s*\n\s*#{0,3}\s*(?:\*\*)?ASSUMPTIONS MADE(?:\*\*)?[\s\S]*$/i,
    ""
  );
  clean = clean.replace(
    /\n#{0,3}\s*(?:\*\*)?ASSUMPTIONS MADE(?:\*\*)?[\s\S]*$/i,
    ""
  );
  clean = clean.replace(/\n*"?AI-generated draft[^"]*"?\s*$/i, "");
  return clean.trim();
}
