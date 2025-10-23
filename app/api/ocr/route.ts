import { NextRequest, NextResponse } from "next/server";
import { extractTextFromImage } from "@/lib/ocr";

export async function POST(req: NextRequest) {
  const { key } = await req.json();
  const result = await extractTextFromImage({ key });
  return NextResponse.json(result);
}
