import { supabase } from "./supabase/server";
import { logger } from "./logger";

/**
 * Per-user daily Claude token cap.
 *
 * Why: one malicious signup running a loop of /api/chat or /api/edit can rack
 * up five-figure Anthropic spend in minutes. We enforce a hard daily ceiling
 * per user_id, checked before every callClaude and refreshed after.
 *
 * Backed by the `usage_log` table (composite PK on user_id + day) so a single
 * upsert per call is enough — no race-prone read/modify/write.
 */

export const DAILY_TOKEN_LIMIT = parseInt(
  process.env.DAILY_TOKEN_LIMIT_PER_USER || "500000",
  10
);

/**
 * Reject any single document longer than this many characters before it ever
 * reaches Claude. ~400k chars ≈ 100k tokens, well inside the 200k context but
 * deliberately bounded to prevent absurd-cost single calls.
 */
export const MAX_DOC_CHARS = parseInt(
  process.env.MAX_DOC_CHARS || "400000",
  10
);

export class BudgetExceededError extends Error {
  constructor(public used: number, public limit: number) {
    super(`Daily token budget exceeded (${used}/${limit})`);
    this.name = "BudgetExceededError";
  }
}

function todayUTC(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Returns total tokens (input + output) used by `userId` today. */
export async function getDailyUsage(userId: string): Promise<number> {
  const { data, error } = await supabase
    .from("usage_log")
    .select("input_tokens, output_tokens")
    .eq("user_id", userId)
    .eq("day", todayUTC())
    .maybeSingle();

  if (error) {
    logger.error({ err: error, userId }, "usage_log read failed");
    // Fail-closed: if we can't read the counter, deny new spend.
    throw new BudgetExceededError(-1, DAILY_TOKEN_LIMIT);
  }
  if (!data) return 0;
  return Number(data.input_tokens || 0) + Number(data.output_tokens || 0);
}

/** Throws BudgetExceededError if the user has already hit the daily cap. */
export async function assertWithinBudget(userId: string): Promise<void> {
  const used = await getDailyUsage(userId);
  if (used >= DAILY_TOKEN_LIMIT) {
    throw new BudgetExceededError(used, DAILY_TOKEN_LIMIT);
  }
}

/**
 * Atomically adds tokens to today's counter for the user. Calls the
 * `usage_increment` Postgres function (see migrations/004_atomic_usage.sql)
 * so two concurrent Claude calls can't lose an update to each other.
 */
export async function recordUsage(
  userId: string,
  inputTokens: number,
  outputTokens: number
): Promise<void> {
  const { error } = await supabase.rpc("usage_increment", {
    p_user_id: userId,
    p_day: todayUTC(),
    p_input_tokens: inputTokens,
    p_output_tokens: outputTokens,
  });

  if (error) logger.error({ err: error, userId }, "usage_log write failed");
}

/** Guard for document text inputs before they reach Claude. */
export function assertWithinDocSize(text: string): void {
  if (text.length > MAX_DOC_CHARS) {
    throw new DocTooLargeError(text.length, MAX_DOC_CHARS);
  }
}

export class DocTooLargeError extends Error {
  constructor(public actual: number, public limit: number) {
    super(`Document too large: ${actual} chars (limit ${limit})`);
    this.name = "DocTooLargeError";
  }
}
