import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  // Propagate a request ID so server-side logs can be correlated. Reuse any
  // client-supplied ID (useful for tracing across edge → origin); otherwise mint one.
  const requestId = request.headers.get("x-request-id") || crypto.randomUUID();

  // Clone the request so downstream handlers read the same header value we
  // set on the response (getRequestLogger() in lib/logger.ts reads from here).
  const forwardedHeaders = new Headers(request.headers);
  forwardedHeaders.set("x-request-id", requestId);

  // Run Supabase auth session refresh + route protection
  const response = await updateSession(request);
  response.headers.set("x-request-id", requestId);

  // Add security headers
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  response.headers.set(
    "Strict-Transport-Security",
    "max-age=31536000; includeSubDomains"
  );
  // Next.js dev mode (Fast Refresh / HMR) requires 'unsafe-eval' to execute
  // the React runtime. Production builds don't need it.
  // Cloudflare Turnstile needs to load from challenges.cloudflare.com AND spin
  // up a Web Worker from a blob URL for its challenge code — `blob:` in
  // script-src is what lets that worker execute. Without it, Turnstile hangs
  // on "Unable to connect to website".
  const scriptSrc =
    process.env.NODE_ENV === "development"
      ? "script-src 'self' 'unsafe-inline' 'unsafe-eval' blob: https://challenges.cloudflare.com"
      : "script-src 'self' 'unsafe-inline' blob: https://challenges.cloudflare.com";

  // Pin connect-src to the exact Supabase project URL rather than `*.supabase.co`
  // so a compromised subdomain of an unrelated Supabase project can't exfiltrate
  // session tokens. Falls back to the wildcard only if the env var is missing
  // (e.g. during a misconfigured deploy — prefer degraded security over a broken app).
  const supabaseOrigin = process.env.NEXT_PUBLIC_SUPABASE_URL || "*.supabase.co";
  response.headers.set(
    "Content-Security-Policy",
    [
      "default-src 'self'",
      scriptSrc,
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob:",
      "font-src 'self' fonts.gstatic.com",
      `connect-src 'self' ${supabaseOrigin} wss://${supabaseOrigin.replace(/^https?:\/\//, "")}`,
      "frame-src 'self' https://challenges.cloudflare.com",
      "worker-src 'self' blob:",
    ].join("; ")
  );

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|ico)$).*)",
  ],
};
