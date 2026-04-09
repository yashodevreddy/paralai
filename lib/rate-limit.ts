import { NextRequest, NextResponse } from "next/server";

interface RateLimitEntry {
  timestamps: number[];
}

const store = new Map<string, RateLimitEntry>();

// Clean up old entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  store.forEach((entry, key) => {
    entry.timestamps = entry.timestamps.filter((t: number) => now - t < 60000);
    if (entry.timestamps.length === 0) store.delete(key);
  });
}, 300000);

const LIMITS = {
  ai: 20,      // 20 requests per minute for AI routes
  general: 60, // 60 requests per minute for general routes
} as const;

type LimitType = keyof typeof LIMITS;

function getIdentifier(request: NextRequest): string {
  // Use the last IP in x-forwarded-for chain (closest to the proxy) to resist spoofing
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const ips = forwardedFor.split(",").map((ip) => ip.trim()).filter(Boolean);
    if (ips.length > 0) return ips[ips.length - 1];
  }
  return request.headers.get("x-real-ip") || request.ip || "127.0.0.1";
}

export function checkRateLimit(
  request: NextRequest,
  type: LimitType
): { success: true } | { success: false; response: NextResponse } {
  const identifier = getIdentifier(request);
  const key = `${type}:${identifier}`;
  const limit = LIMITS[type];
  const now = Date.now();
  const windowMs = 60000; // 1 minute

  let entry = store.get(key);
  if (!entry) {
    entry = { timestamps: [] };
    store.set(key, entry);
  }

  // Remove timestamps outside the window
  entry.timestamps = entry.timestamps.filter((t) => now - t < windowMs);

  if (entry.timestamps.length >= limit) {
    const oldestInWindow = entry.timestamps[0];
    const retryAfter = Math.ceil((oldestInWindow + windowMs - now) / 1000);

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

  entry.timestamps.push(now);
  return { success: true };
}
