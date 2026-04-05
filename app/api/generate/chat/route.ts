import { NextRequest, NextResponse } from "next/server";
import { callClaude } from "@/lib/anthropic";
import { GENERATION_CHAT_PROMPT } from "@/lib/prompts";

export async function POST(request: NextRequest) {
  try {
    const { messages } = await request.json();

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "messages array is required" },
        { status: 400 }
      );
    }

    const claudeMessages = messages.map((m: { role: string; content: string }) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    }));

    const reply = await callClaude(GENERATION_CHAT_PROMPT, claudeMessages, 2000);

    const readyToGenerate = reply.includes("[READY_TO_GENERATE]");
    const cleanReply = reply.replace(/\[READY_TO_GENERATE\]/g, "").trim();

    return NextResponse.json({ reply: cleanReply, readyToGenerate });
  } catch (error) {
    console.error("Generate chat error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Chat failed" },
      { status: 500 }
    );
  }
}
