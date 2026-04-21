import Anthropic from "@anthropic-ai/sdk";
import { assertWithinBudget, recordUsage } from "./usage";
import { logger } from "./logger";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

/**
 * Two model tiers:
 *  - "premium" → Opus 4.6 for risk analysis, final clause drafting, complex
 *    Q&A, and editing where every clause matters.
 *  - "fast" → Sonnet 4.6 for extraction, chat, generation chat, and routine
 *    operations where latency + cost matter more than peak reasoning.
 */
export type ClaudeTier = "premium" | "fast";

const MODEL_FOR_TIER: Record<ClaudeTier, string> = {
  premium: "claude-opus-4-6",
  fast: "claude-sonnet-4-6",
};

export interface CallClaudeOptions {
  /**
   * If provided, the per-user daily token cap is enforced before the call and
   * usage is recorded after. Omit only for unauthenticated/system calls.
   */
  userId?: string;
  tier?: ClaudeTier;
}

export async function callClaude(
  systemPrompt: string,
  messages: Array<{ role: "user" | "assistant"; content: string }>,
  maxTokens: number = 4000,
  opts: CallClaudeOptions = {}
): Promise<string> {
  const { userId, tier = "premium" } = opts;

  if (userId) {
    await assertWithinBudget(userId);
  }

  const response = await client.messages.create({
    model: MODEL_FOR_TIER[tier],
    max_tokens: maxTokens,
    system: systemPrompt,
    messages: messages,
  });

  if (userId) {
    // Await so Vercel's serverless runtime doesn't freeze the instance before
    // the write lands. Swallow errors — failing to record usage must never
    // fail the user-facing response; the budget check on the next call picks
    // up eventual consistency and the log line surfaces the miss.
    try {
      await recordUsage(
        userId,
        response.usage?.input_tokens || 0,
        response.usage?.output_tokens || 0
      );
    } catch (err) {
      logger.error({ err, userId }, "recordUsage failed");
    }
  }

  const textBlock = response.content.find((block) => block.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("No text response from Claude");
  }
  return textBlock.text;
}

/**
 * Streaming variant of callClaude. Yields text deltas as they arrive and
 * returns the full accumulated text at the end. Budget is checked up-front
 * and usage is recorded once the stream completes — same contract as
 * callClaude, just delivered incrementally.
 */
export async function* callClaudeStream(
  systemPrompt: string,
  messages: Array<{ role: "user" | "assistant"; content: string }>,
  maxTokens: number = 4000,
  opts: CallClaudeOptions = {}
): AsyncGenerator<string, string, void> {
  const { userId, tier = "premium" } = opts;

  if (userId) {
    await assertWithinBudget(userId);
  }

  const stream = client.messages.stream({
    model: MODEL_FOR_TIER[tier],
    max_tokens: maxTokens,
    system: systemPrompt,
    messages: messages,
  });

  let fullText = "";
  for await (const event of stream) {
    if (
      event.type === "content_block_delta" &&
      event.delta.type === "text_delta"
    ) {
      const chunk = event.delta.text;
      fullText += chunk;
      yield chunk;
    }
  }

  const finalMessage = await stream.finalMessage();

  if (userId) {
    try {
      await recordUsage(
        userId,
        finalMessage.usage?.input_tokens || 0,
        finalMessage.usage?.output_tokens || 0
      );
    } catch (err) {
      logger.error({ err, userId }, "recordUsage failed");
    }
  }

  return fullText;
}
