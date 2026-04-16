import { NextRequest, NextResponse } from "next/server";
import { callClaude } from "@/lib/anthropic";
import { GENERATION_CHAT_PROMPT } from "@/lib/prompts";
import { generateChatSchema, validateBody } from "@/lib/validation";
import { checkRateLimit } from "@/lib/rate-limit";
import { requireAuth } from "@/lib/auth";
import { BudgetExceededError } from "@/lib/usage";
import { logger } from "@/lib/logger";

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth(request);
    if (!auth.success) return auth.response;

    const rateCheck = await checkRateLimit(request, "ai", auth.userId);
    if (!rateCheck.success) return rateCheck.response;

    const body = await request.json();
    const validation = validateBody(generateChatSchema, body);
    if (!validation.success) return validation.response;
    const { messages } = validation.data;

    const claudeMessages = messages.map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    }));

    const reply = await callClaude(GENERATION_CHAT_PROMPT, claudeMessages, 2000, {
      userId: auth.userId,
      tier: "fast",
    });

    const readyToGenerate = reply.includes("[READY_TO_GENERATE]");
    const cleanReply = reply.replace(/\[READY_TO_GENERATE\]/g, "").trim();

    return NextResponse.json({ reply: cleanReply, readyToGenerate });
  } catch (error) {
    if (error instanceof BudgetExceededError) {
      return NextResponse.json({ error: "Daily AI budget exceeded" }, { status: 429 });
    }
    logger.error({ err: error }, "Generate chat failed");
    return NextResponse.json(
      { error: "Chat failed" },
      { status: 500 }
    );
  }
}
