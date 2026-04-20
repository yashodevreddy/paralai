import { Document } from "./types";

type SSEEvent =
  | { type: "delta"; text: string }
  | { type: "done"; document: Document }
  | { type: "error"; error: string; status?: number };

/**
 * Consume an SSE stream from /api/generate and return the final document.
 * Pass onDelta to receive live text chunks (for a streaming preview).
 * Throws on error events or if the stream ends without a done event.
 */
export async function consumeGenerateStream(
  res: Response,
  onDelta?: (text: string) => void,
): Promise<Document> {
  if (!res.body) throw new Error("No response body");
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let doneDoc: Document | null = null;
  let errorMsg: string | null = null;

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const parts = buffer.split("\n\n");
    buffer = parts.pop() ?? "";
    for (const part of parts) {
      const line = part.split("\n").find((l) => l.startsWith("data: "));
      if (!line) continue;
      const payload = line.slice(6);
      try {
        const evt = JSON.parse(payload) as SSEEvent;
        if (evt.type === "delta") {
          onDelta?.(evt.text);
        } else if (evt.type === "done") {
          doneDoc = evt.document;
        } else if (evt.type === "error") {
          errorMsg = evt.error;
        }
      } catch {
        // skip malformed event
      }
    }
  }

  if (errorMsg) throw new Error(errorMsg);
  if (!doneDoc) throw new Error("Stream ended without a document");
  return doneDoc;
}

/**
 * Surface the actual server message when a response isn't JSON — e.g. Vercel's
 * "An error occurred..." text page on function timeouts — instead of leaking
 * a JSON.parse SyntaxError to the user.
 */
export async function readErrorMessage(res: Response, fallback: string): Promise<string> {
  const text = await res.text();
  try {
    const data = JSON.parse(text);
    if (data?.error) return data.error;
  } catch {
    // fall through
  }
  if (res.status === 504 || /timeout/i.test(text)) {
    return "The server took too long to respond. Try a shorter document or try again.";
  }
  return fallback;
}
