import { NextRequest, NextResponse } from "next/server";
import { supabase } from "./supabase/server";
import { logger } from "./logger";

/**
 * Distributed rate limiter backed by the `rate_limit` Postgres table and the
 * `rate_limit_increment` SQL function. Replaces the old in-memory Map which
 * couldn't survive multi-instance / serverless deployments.
 *
 * Strategy: fixed-window counter, one row per identifier per minute.
 * The atomic INSERT … ON CONFLICT inside the SQL function guarantees
 * correctness under concurrency without explicit locking.
 *
 * Identifier: prefer the authenticated user_id (passed in by the route after
 * requireAuth succeeds). Falls back to client IP for unauthenticated routes.
 *
 * Failure mode: fail-OPEN. If Supabase is unreachable, we let the request
 * through rather than break the entire app — other code paths in the same
 * request would also be broken anyway, so the rate limiter going down is moot.
 */

const LIMITS = {
  ai: 20, // 20 requests per minute for AI routes
  general: 60, // 60 requests per minute for general routes
} as const;

type LimitType = keyof typeof LIMITS;

function getIpIdentifier(request: NextRequest): string {
  // Last IP in x-forwarded-for chain (closest to proxy) — resists spoofing
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const ips = forwardedFor
      .split(",")
      .map((ip) => ip.trim())
      .filter(Boolean);
    if (ips.length > 0) return ips[ips.length - 1];
  }
  return request.headers.get("x-real-ip") || request.ip || "127.0.0.1";
}

function currentMinuteIso(): string {
  return new Date(Math.floor(Date.now() / 60_000) * 60_000).toISOString();
}

export async function checkRateLimit(
  request: NextRequest,
  type: LimitType,
  userId?: string
): Promise<{ success: true } | { success: false; response: NextResponse }> {
  const subject = userId ? `user:${userId}` : `ip:${getIpIdentifier(request)}`;
  const identifier = `${type}:${subject}`;
  const limit = LIMITS[type];
  const minute = currentMinuteIso();

  const { data, error } = await supabase.rpc("rate_limit_increment", {
    p_identifier: identifier,
    p_minute: minute,
    p_limit: limit,
  });

  if (error) {
    // Fail-open: log and let the request through.
    logger.error({ err: error }, "rate_limit_increment failed");
    return { success: true };
  }

  // RPC returns an array of rows; we expect exactly one.
  const row = Array.isArray(data) ? data[0] : data;
  if (row?.exceeded) {
    // Compute Retry-After as seconds remaining in the current minute.
    const retryAfter = 60 - Math.floor((Date.now() % 60_000) / 1000);
    return {
      success: false,
      response: NextResponse.json(
        { error: "Too many requests. Please try again shortly." },
        {
          status: 429,
          headers: { "Retry-After": String(retryAfter) },
        }
      ),
    };
  }

  return { success: true };
}
