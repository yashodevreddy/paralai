import { NextRequest, NextResponse } from "next/server";
import { getTemplates } from "@/lib/storage";
import { requireAuth } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAuth(request);
    if (!auth.success) return auth.response;

    const rateCheck = await checkRateLimit(request, "general", auth.userId);
    if (!rateCheck.success) return rateCheck.response;

    const templates = await getTemplates(auth.userId);
    return NextResponse.json({ templates });
  } catch (error) {
    console.error("Error loading templates:", error);
    return NextResponse.json({ templates: [] });
  }
}
