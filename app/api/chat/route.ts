import { NextRequest, NextResponse } from "next/server";
import { callClaude } from "@/lib/anthropic";
import { CHAT_PROMPT, buildChatMessages } from "@/lib/prompts";
import { getDocument, getConversation, saveConversation, generateId } from "@/lib/storage";
import { Message } from "@/lib/types";
import { chatSchema, validateBody } from "@/lib/validation";
import { checkRateLimit } from "@/lib/rate-limit";
import { requireAuth } from "@/lib/auth";
import { assertWithinDocSize, BudgetExceededError, DocTooLargeError } from "@/lib/usage";
import { logger } from "@/lib/logger";

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth(request);
    if (!auth.success) return auth.response;

    const rateCheck = await checkRateLimit(request, "ai", auth.userId);
    if (!rateCheck.success) return rateCheck.response;

    const body = await request.json();
    const validation = validateBody(chatSchema, body);
    if (!validation.success) return validation.response;
    const { documentId, message } = validation.data;

    const doc = await getDocument(documentId, auth.userId);
    if (!doc) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }

    let conversation = await getConversation(documentId, auth.userId);
    if (!conversation) {
      conversation = { id: generateId(), documentId, messages: [] };
    }

    assertWithinDocSize(doc.currentText);

    const claudeMessages = buildChatMessages(doc.currentText, conversation.messages, message);
    const response = await callClaude(CHAT_PROMPT, claudeMessages, 4000, {
      userId: auth.userId,
      tier: "fast",
    });

    const now = new Date().toISOString();
    const userMsg: Message = { role: "user", content: message, createdAt: now };
    const assistantMsg: Message = { role: "assistant", content: response, createdAt: now };

    conversation.messages.push(userMsg, assistantMsg);
    await saveConversation(conversation, auth.userId);

    return NextResponse.json({ response, conversation });
  } catch (error) {
    if (error instanceof BudgetExceededError) {
      return NextResponse.json({ error: "Daily AI budget exceeded" }, { status: 429 });
    }
    if (error instanceof DocTooLargeError) {
      return NextResponse.json({ error: "Document is too large to process" }, { status: 413 });
    }
    logger.error({ err: error }, "Chat failed");
    return NextResponse.json(
      { error: "Chat failed" },
      { status: 500 }
    );
  }
}
