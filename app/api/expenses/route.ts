import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { ExpenseInput } from "@/lib/zod-schemas";
import { computeAllocations } from "@/lib/rules-engine";
import { writeAudit } from "@/lib/audit";
import { withFamilyGuard } from "@/lib/guard";

export const POST = withFamilyGuard({ bodySchema: ExpenseInput, requireBody: true }, async ({ input, ctx }) => {
  const agreement = await prisma.agreement.findFirst({ where: { familyId: ctx.familyId }});
  const { allocations, ruleSnapshot, flags } = computeAllocations(agreement?.jsonRules, {
    familyId: ctx.familyId, amount: input.amount, category: input.category
  });

  const expense = await prisma.expense.create({
    data: {
      familyId: ctx.familyId,
      payerId: ctx.userId,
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
        })),
      },
    },
    include: { allocations: true },
  });

  await writeAudit({
    familyId: ctx.familyId,
    entityType: "expense",
    entityId: expense.id,
    action: "create",
    actorId: ctx.userId,
    diff: { expense, flags },
  });

  return NextResponse.json({ expense, flags }, { status: 201 });
});
