import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { requireAuth } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { accountUpdateSchema, validateBody } from "@/lib/validation";
import { logger } from "@/lib/logger";

// Updates the signed-in user's display name and firm name by mutating
// raw_user_meta_data via the Supabase admin API. We store profile data in
// user_metadata (no separate users table) so the mutation is a single call.
export async function PATCH(request: NextRequest) {
  try {
    const auth = await requireAuth(request);
    if (!auth.success) return auth.response;

    const rateCheck = await checkRateLimit(request, "general", auth.userId);
    if (!rateCheck.success) return rateCheck.response;

    const body = await request.json();
    const validation = validateBody(accountUpdateSchema, body);
    if (!validation.success) return validation.response;

    const { name, firmName } = validation.data;

    const adminClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    // Read existing metadata so we don't clobber future keys when callers send
    // only the fields they want to change.
    const { data: existing, error: readError } = await adminClient.auth.admin.getUserById(auth.userId);
    if (readError || !existing.user) {
      logger.error({ err: readError, userId: auth.userId }, "Account update — failed to load user");
      return NextResponse.json({ error: "Failed to load account" }, { status: 500 });
    }

    const mergedMetadata = {
      ...existing.user.user_metadata,
      name,
      firm_name: firmName ?? "",
    };

    const { error: updateError } = await adminClient.auth.admin.updateUserById(auth.userId, {
      user_metadata: mergedMetadata,
    });

    if (updateError) {
      logger.error({ err: updateError, userId: auth.userId }, "Account update failed");
      return NextResponse.json({ error: "Failed to update account" }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      profile: { name, firmName: firmName ?? "" },
    });
  } catch (error) {
    logger.error({ err: error }, "Account update threw");
    return NextResponse.json({ error: "Account update failed" }, { status: 500 });
  }
}
