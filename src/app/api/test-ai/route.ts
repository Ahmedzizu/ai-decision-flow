import { NextResponse } from "next/server";
import { askYesNo } from "@/lib/ai";

export async function GET() {
  try {
    const answer = await askYesNo(
      "A customer says: 'My app crashes every time I log in.' Is this a support request?"
    );
    return NextResponse.json({ ok: true, answer });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
