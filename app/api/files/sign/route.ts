import { NextRequest, NextResponse } from "next/server";
import { getSignedPutUrl } from "@/lib/s3";

export async function POST(req: NextRequest) {
  const { key, contentType } = await req.json();
  const url = await getSignedPutUrl(key, contentType);
  return NextResponse.json({ url, key });
}
