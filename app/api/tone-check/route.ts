import { NextRequest, NextResponse } from "next/server";

function moderateAndRewrite(text: string, strictness: "standard"|"strict" = "standard") {
  const flags: string[] = [];
  if (/[A-Z]{6,}/.test(text)) flags.push("all_caps");
  if (/[!?.]{4,}/.test(text)) flags.push("excess_punct");
  if (/(idiot|stupid|hate|useless)/i.test(text)) flags.push("insult");
  const score = Math.max(0, 100 - flags.length * 25);
  const rewrite = text
    .replace(/\b(idiot|stupid)\b/gi, "unhelpful")
    .replace(/[!?.]{2,}/g, ".");
  const suggestion = "Use facts, dates, and neutral phrasing; avoid blame. Focus on the child’s needs.";
  const explanation = "We look for caps, excessive punctuation, and red-flag words, then suggest a calmer rewrite.";
  return { score, flags, suggestion, rewrite, explanation };
}

export async function POST(req: NextRequest) {
  const { text, strictness } = await req.json();
  return NextResponse.json(moderateAndRewrite(String(text || ""), strictness ?? "standard"));
}
