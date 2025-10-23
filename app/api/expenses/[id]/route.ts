import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { writeAudit } from "@/lib/audit";
import { requireSession } from "@/lib/auth";

export async function PATCH(req: NextRequest, { params }: { params: { id: string }}) {
  const user = await requireSession();
  const updates = await req.json();
  const prev = await prisma.expense.findUnique({ where: { id: params.id }});
  if (!prev) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const next = await prisma.expense.update({ where: { id: params.id }, data: updates });
  await writeAudit({
    familyId: prev.familyId, entityType: "expense", entityId: prev.id,
    action: "update", actorId: user.id, diff: { before: prev, after: next }
  });
  return NextResponse.json({ expense: next });
}
