import { NextResponse } from "next/server";
import { getDocuments } from "@/lib/storage";

export async function GET() {
  try {
    const documents = getDocuments();
    return NextResponse.json({ documents });
  } catch (error) {
    console.error("Error loading documents:", error);
    return NextResponse.json({ documents: [] });
  }
}
