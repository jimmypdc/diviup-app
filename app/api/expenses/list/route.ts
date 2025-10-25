import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { withFamilyGuard, scopeByFamily } from "@/lib/guard";

export const GET = withFamilyGuard({}, async ({ ctx }) => {
  const expenses = await prisma.expense.findMany(
    scopeByFamily({ where: {}, orderBy: { createdAt: "desc" }, include: { allocations: true } } as const, ctx.familyId)
  );
  return NextResponse.json({ expenses });
});
