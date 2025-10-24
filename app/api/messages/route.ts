import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { withFamilyGuard } from "@/lib/guard";

const CreateThreadInput = z.object({
  familyId: z.string().cuid(),
  topic: z.string().min(1),
});

export const POST = withFamilyGuard({ bodySchema: CreateThreadInput, requireBody: true }, async ({ input, ctx }) => {
  const thread = await prisma.messageThread.create({
    data: { familyId: ctx.familyId, topic: input.topic, createdBy: ctx.userId },
  });
  return NextResponse.json({ thread }, { status: 201 });
});
