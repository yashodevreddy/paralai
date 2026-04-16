/**
 * Extracts and parses JSON from Claude's response, which may include
 * markdown backticks, extra text before/after, etc.
 */
export function parseJsonFromResponse(text: string): unknown {
  // Try direct parse first
  try {
    return JSON.parse(text);
  } catch {
    // ignore
  }

  // Strip markdown code fences
  let cleaned = text.replace(/```json\s*/gi, "").replace(/```\s*/g, "");

  // Try again after stripping
  try {
    return JSON.parse(cleaned.trim());
  } catch {
    // ignore
  }

  // Try to find JSON object in the text
  const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    try {
      return JSON.parse(jsonMatch[0]);
    } catch {
      // ignore
    }
  }

  throw new Error("Could not extract valid JSON from AI response");
}
