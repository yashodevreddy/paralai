import { Resend } from "resend";
import { logger } from "./logger";

// Centralised transactional-email helper. Falls back to a no-op when
// RESEND_API_KEY is not set (e.g. local dev) so flows like account deletion
// don't break when the developer hasn't provisioned Resend.

const FROM = process.env.EMAIL_FROM || "ParaLAI <onboarding@resend.dev>";
const apiKey = process.env.RESEND_API_KEY;
const resend = apiKey ? new Resend(apiKey) : null;

export async function sendEmail({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}): Promise<{ ok: boolean; id?: string; error?: string }> {
  if (!resend) {
    // Surface clearly in logs so missing config is obvious but never blocks the caller.
    logger.warn({ to }, "RESEND_API_KEY not configured — skipping send");
    return { ok: false, error: "resend_not_configured" };
  }

  try {
    const { data, error } = await resend.emails.send({ from: FROM, to, subject, html });
    if (error) {
      logger.error({ err: error, to, subject }, "Resend send failed");
      return { ok: false, error: error.message };
    }
    return { ok: true, id: data?.id };
  } catch (err) {
    logger.error({ err, to, subject }, "Email send threw");
    return { ok: false, error: err instanceof Error ? err.message : "unknown" };
  }
}

// Escape user-provided strings before interpolating into HTML templates.
function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function goodbyeEmail(
  email: string,
  displayName?: string | null
): { subject: string; html: string } {
  const safeName = escapeHtml(displayName?.trim() || "there");
  const safeEmail = escapeHtml(email);
  return {
    subject: "Your ParaLAI account has been deleted",
    html: `<!DOCTYPE html>
<html>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 32px 24px; color: #0f172a; line-height: 1.5;">
  <h1 style="font-size: 20px; margin: 0 0 16px; color: #0f172a;">Your account has been deleted</h1>
  <p>Hi ${safeName},</p>
  <p>We&apos;ve deleted your ParaLAI account (<strong>${safeEmail}</strong>) along with all associated documents, templates, and conversation history, as you requested.</p>
  <p>If this wasn&apos;t you, contact us at <a href="mailto:support@paralai.in" style="color: #2563eb;">support@paralai.in</a> immediately and we&apos;ll investigate.</p>
  <p>Thanks for trying ParaLAI.</p>
  <p style="color: #64748b; font-size: 13px; margin-top: 32px;">— The ParaLAI team</p>
</body>
</html>`,
  };
}
