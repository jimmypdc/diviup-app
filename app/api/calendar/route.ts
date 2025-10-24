import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { withFamilyGuard } from "@/lib/guard";

export const GET = withFamilyGuard({}, async ({ ctx }) => {
  const events = await prisma.calendarEvent.findMany({
    where: { familyId: ctx.familyId },
    orderBy: { startAt: "asc" },
  });
  return NextResponse.json({ events });
});
