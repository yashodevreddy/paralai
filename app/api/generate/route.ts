import { NextRequest, NextResponse } from "next/server";
import { callClaude, callClaudeStream } from "@/lib/anthropic";
import { GENERATION_PROMPT } from "@/lib/prompts";
import { getTemplate, saveDocument, generateId } from "@/lib/storage";
import { Document } from "@/lib/types";
import { generateSchema, validateBody } from "@/lib/validation";
import { checkRateLimit } from "@/lib/rate-limit";
import { requireAuth } from "@/lib/auth";
import { assertWithinDocSize, BudgetExceededError, DocTooLargeError } from "@/lib/usage";
import { logger } from "@/lib/logger";

export async function POST(request: NextRequest) {
  const auth = await requireAuth(request);
  if (!auth.success) return auth.response;

  const rateCheck = await checkRateLimit(request, "ai", auth.userId);
  if (!rateCheck.success) return rateCheck.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const validation = validateBody(generateSchema, body);
  if (!validation.success) return validation.response;
  const data = validation.data;

  // Resolve Path A inputs (template fetch, size check) before the stream starts
  // so we can still return clean JSON errors for these failure modes.
  let pathAInputs:
    | { systemPrompt: string; userContent: string; category: string; title: string }
    | null = null;

  if (data.generationPath === "A") {
    let originalText: string;
    let category: string;
    let title: string;

    if ("templateId" in data && data.templateId) {
      const template = await getTemplate(data.templateId, auth.userId);
      if (!template) {
        return NextResponse.json({ error: "Template not found" }, { status: 404 });
      }
      originalText = template.originalText;
      category = template.category;
      title = template.title;
    } else if ("templateText" in data && data.templateText) {
      originalText = data.templateText;
      category = data.templateCategory;
      title = data.templateTitle;
    } else {
      return NextResponse.json(
        { error: "Either templateId or templateText is required" },
        { status: 400 }
      );
    }

    let filledText = originalText;
    if (data.variables) {
      for (const [key, value] of Object.entries(data.variables)) {
        if (String(value).trim()) {
          const regex = new RegExp(`\\{\\{${key}\\}\\}`, "g");
          filledText = filledText.replace(regex, String(value));
        }
      }
    }
    filledText = filledText.replace(/\{\{[^}]+\}\}/g, "_____________");

    try {
      assertWithinDocSize(filledText);
    } catch (err) {
      if (err instanceof DocTooLargeError) {
        return NextResponse.json(
          { error: "Document is too large to process" },
          { status: 413 }
        );
      }
      throw err;
    }

    const consistencyPrompt = `You are a senior legal draftsman reviewing a filled-in template under Indian law.

Review this document for:
1. Internal inconsistencies between clauses (e.g., conflicting dates, mismatched party names, contradictory terms).
2. Legal correctness under Indian law — flag anything that would be void or unenforceable.
3. Proper formatting and numbering consistency.

Blank fields marked with "_____________ " are intentionally left empty for the user to fill in later. Do NOT fill them in or remove them.

Return ONLY the final document text. Do NOT add any commentary, recommendations, quality checks, notes, or any text that is not part of the legal document itself.`;

    pathAInputs = {
      systemPrompt: consistencyPrompt,
      userContent: `Document:\n\n${filledText}`,
      category,
      title,
    };
  }

  const prefilledContext =
    data.generationPath === "B"
      ? (body as { prefilledContext?: Document["extractedContext"] }).prefilledContext
      : undefined;

  const encoder = new TextEncoder();
  const send = (controller: ReadableStreamDefaultController, payload: unknown) => {
    controller.enqueue(encoder.encode(`data: ${JSON.stringify(payload)}\n\n`));
  };

  const stream = new ReadableStream({
    async start(controller) {
      try {
        let generatedText = "";
        let docType = "";
        let docName = "";

        if (data.generationPath === "A" && pathAInputs) {
          const iter = callClaudeStream(
            pathAInputs.systemPrompt,
            [{ role: "user", content: pathAInputs.userContent }],
            16000,
            { userId: auth.userId }
          );
          for await (const chunk of iter) {
            generatedText += chunk;
            send(controller, { type: "delta", text: chunk });
          }

          docType = pathAInputs.category;
          const typeAbbrevs: [string, string][] = [
            ["non-disclosure", "NDA"], ["nda", "NDA"],
            ["memorandum of understanding", "MoU"], ["mou", "MoU"],
            ["power of attorney", "PoA"], ["poa", "PoA"],
            ["service agreement", "Service Agreement"], ["employment", "Employment Agreement"],
            ["shareholder", "Shareholder Agreement"], ["lease", "Lease Agreement"],
            ["loan", "Loan Agreement"], ["partnership", "Partnership Agreement"],
          ];
          const catLower = pathAInputs.category.toLowerCase();
          const shortType =
            typeAbbrevs.find(([key]) => catLower.includes(key))?.[1] || pathAInputs.category;
          const varValues = data.variables
            ? Object.values(data.variables)
                .filter(Boolean)
                .slice(0, 2)
                .map((v) => String(v).split(/\s+/).slice(0, 2).join(" "))
            : [];
          docName =
            varValues.length > 0
              ? `${shortType} - ${varValues.join(" & ")}`
              : `${shortType} - ${pathAInputs.title}`;
        } else if (data.generationPath === "B") {
          let prompt = data.description;
          if (prefilledContext) {
            prompt = `Context from reviewed document:
- Document Type: ${prefilledContext.documentType || "Not specified"}
- Parties: ${prefilledContext.parties?.party1 || "Party 1"} and ${prefilledContext.parties?.party2 || "Party 2"}
- Jurisdiction: ${prefilledContext.jurisdiction || "India"}
- Governing Law: ${prefilledContext.governingLaw || "Laws of India"}
- Effective Date: ${prefilledContext.effectiveDate || "Not specified"}

Lawyer's instructions:
${data.description}`;
          }

          const iter = callClaudeStream(
            GENERATION_PROMPT,
            [{ role: "user", content: prompt }],
            16000,
            { userId: auth.userId }
          );
          for await (const chunk of iter) {
            generatedText += chunk;
            send(controller, { type: "delta", text: chunk });
          }

          docType = prefilledContext?.documentType || "Generated Document";
          try {
            const titleResult = await callClaude(
              `Generate a document title. Maximum 8 words total. Format: {Type} - {3-4 word descriptor}
Use short type names: NDA, Service Agreement, Employment Agreement, MoU, PoA, Shareholder Agreement.
The descriptor should identify parties or purpose.
Examples: NDA - Mutual TechCorp Partnership | Employment Agreement - Senior Developer Offer
Return ONLY the title. Nothing else.`,
              [{ role: "user", content: data.description }],
              25,
              { userId: auth.userId, tier: "fast" }
            );
            const firstLine = titleResult.trim().split("\n")[0].replace(/["'*#`]/g, "").trim();
            docName = firstLine.split(/\s+/).slice(0, 8).join(" ") || "Generated Document";
          } catch {
            docName = "Generated Document";
          }
        }

        const now = new Date().toISOString();
        const doc: Document = {
          id: generateId(),
          fileName: docName || `Generated ${docType}`,
          filePath: "",
          originalText: generatedText,
          currentText: generatedText,
          documentType: docType,
          parties: {
            party1: prefilledContext?.parties?.party1 || "",
            party2: prefilledContext?.parties?.party2 || "",
          },
          jurisdiction: prefilledContext?.jurisdiction || "India",
          governingLaw: prefilledContext?.governingLaw || "Laws of India",
          effectiveDate: prefilledContext?.effectiveDate || "",
          summary: "",
          riskLevel: "",
          riskFlags: [],
          extractedContext: {
            documentType: docType,
            parties: {
              party1: prefilledContext?.parties?.party1 || "",
              party2: prefilledContext?.parties?.party2 || "",
            },
            jurisdiction: prefilledContext?.jurisdiction || "India",
            governingLaw: prefilledContext?.governingLaw || "Laws of India",
            effectiveDate: prefilledContext?.effectiveDate || "",
            summary: "",
          },
          createdAt: now,
          updatedAt: now,
        };

        await saveDocument(doc, auth.userId);
        send(controller, { type: "done", document: doc });
        controller.close();
      } catch (error) {
        if (error instanceof BudgetExceededError) {
          send(controller, {
            type: "error",
            error: "Daily AI budget exceeded",
            status: 429,
          });
        } else if (error instanceof DocTooLargeError) {
          send(controller, {
            type: "error",
            error: "Document is too large to process",
            status: 413,
          });
        } else {
          logger.error({ err: error }, "Generate failed");
          send(controller, { type: "error", error: "Generation failed", status: 500 });
        }
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
