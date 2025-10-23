import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";

export async function POST(req: NextRequest) {
  const { amount, currency = "usd" } = await req.json();
  const intent = await stripe.paymentIntents.create({ amount: Math.round(amount * 100), currency });
  return NextResponse.json({ clientSecret: intent.client_secret });
}
