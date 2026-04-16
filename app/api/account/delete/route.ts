import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireAuth } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { validateBody } from "@/lib/validation";
import { sendEmail, goodbyeEmail } from "@/lib/email";
import { logger } from "@/lib/logger";

// Account deletion must require the user to retype their email as a
// soft safety check, same pattern as GitHub / Stripe / Supabase's own UI.
const deleteAccountSchema = z.object({
  confirmEmail: z.string().email("confirmEmail must be a valid email"),
});

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth(request);
    if (!auth.success) return auth.response;

    const rateCheck = await checkRateLimit(request, "general", auth.userId);
    if (!rateCheck.success) return rateCheck.response;

    const body = await request.json();
    const validation = validateBody(deleteAccountSchema, body);
    if (!validation.success) return validation.response;
    const { confirmEmail } = validation.data;

    // Require the confirmation email to match the authenticated user's email
    if (confirmEmail.trim().toLowerCase() !== auth.email.trim().toLowerCase()) {
      return NextResponse.json(
        { error: "Confirmation email does not match your account" },
        { status: 400 }
      );
    }

    // Use a privileged admin client to delete the auth user.
    // The FK CASCADE on documents/templates/conversations wipes all user data.
    const adminClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    // Fire the goodbye email before deletion so the user gets a confirmation
    // even if downstream admin.deleteUser succeeds. Email deliverability must
    // never block the user from deleting, so failures are logged and swallowed.
    const { subject, html } = goodbyeEmail(auth.email);
    await sendEmail({ to: auth.email, subject, html }).catch((err) => {
      logger.error({ err, userId: auth.userId }, "Goodbye email failed, continuing with deletion");
    });

    const { error: deleteError } = await adminClient.auth.admin.deleteUser(auth.userId);
    if (deleteError) {
      logger.error({ err: deleteError, userId: auth.userId }, "Account deletion failed");
      return NextResponse.json(
        { error: "Failed to delete account" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    logger.error({ err: error }, "Account deletion threw");
    return NextResponse.json(
      { error: "Account deletion failed" },
      { status: 500 }
    );
  }
}
