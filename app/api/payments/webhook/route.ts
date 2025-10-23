import { NextRequest, NextResponse } from "next/server";
import { WEBHOOK_SECRET, stripe } from "@/lib/stripe";

export async function POST(req: NextRequest) {
  const sig = req.headers.get("stripe-signature")!;
  const body = await req.text();
  try {
    const event = stripe.webhooks.constructEvent(body, sig, WEBHOOK_SECRET);
    return NextResponse.json({ received: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}
