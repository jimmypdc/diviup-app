import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { ExpenseInput } from "@/lib/zod-schemas";
import { computeAllocations } from "@/lib/rules-engine";
import { getSessionUserFamily } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const input = ExpenseInput.parse(body);
  const { user, family } = await getSessionUserFamily(req, input.familyId);

  const agreement = await prisma.agreement.findFirst({ where: { familyId: family.id }});
  const { allocations, ruleSnapshot, flags } = computeAllocations(agreement?.jsonRules, {
    familyId: family.id, amount: input.amount, category: input.category
  });

  const expense = await prisma.expense.create({
    data: {
      familyId: family.id,
      payerId: user.id,
      category: input.category,
      amount: input.amount,
      date: input.date,
      notes: input.notes,
      receiptUrls: input.receiptKeys,
      ruleSnapshot,
      allocations: {
        create: allocations.map(a => ({
          userId: a.userId,
          percentage: a.percentage,
          amount: a.amount,
        }))
      }
    },
    include: { allocations: true }
  });

  await writeAudit({
    familyId: family.id, entityType: "expense", entityId: expense.id,
    action: "create", actorId: user.id, diff: { expense, flags }
  });

  return NextResponse.json({ expense, flags }, { status: 201 });
}
