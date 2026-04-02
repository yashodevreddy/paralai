import { NextResponse } from "next/server";
import { getTemplates } from "@/lib/storage";

export async function GET() {
  try {
    const templates = getTemplates();
    return NextResponse.json({ templates });
  } catch (error) {
    console.error("Error loading templates:", error);
    return NextResponse.json({ templates: [] });
  }
}
