import { NextRequest, NextResponse } from "next/server";
import { callClaude } from "@/lib/anthropic";
import { CHAT_PROMPT, buildChatMessages } from "@/lib/prompts";
import { getDocument, getConversation, saveConversation, generateId } from "@/lib/storage";
import { Conversation, Message } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const { documentId, message } = await request.json();

    if (!documentId || !message) {
      return NextResponse.json(
        { error: "documentId and message are required" },
        { status: 400 }
      );
    }

    const doc = getDocument(documentId);
    if (!doc) {
      return NextResponse.json(
        { error: "Document not found" },
        { status: 404 }
      );
    }

    // Get or create conversation
    let conversation = getConversation(documentId);
    if (!conversation) {
      conversation = {
        id: generateId(),
        documentId,
        messages: [],
      };
    }

    // Build messages for Claude
    const claudeMessages = buildChatMessages(
      doc.currentText,
      conversation.messages,
      message
    );

    const response = await callClaude(CHAT_PROMPT, claudeMessages, 4000);

    // Save messages
    const now = new Date().toISOString();
    const userMsg: Message = { role: "user", content: message, createdAt: now };
    const assistantMsg: Message = {
      role: "assistant",
      content: response,
      createdAt: now,
    };

    conversation.messages.push(userMsg, assistantMsg);
    saveConversation(conversation);

    return NextResponse.json({
      response,
      conversation,
    });
  } catch (error) {
    console.error("Chat error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Chat failed" },
      { status: 500 }
    );
  }
}
