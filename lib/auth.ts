import { getServerSession } from "next-auth";
import { authOptions } from "./nextauth";
import { prisma } from "./db";
import type { NextRequest } from "next/server";

export async function requireSession() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) throw new Error("Unauthorized");
  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) throw new Error("Unauthorized");
  return user;
}

export async function getSessionUserFamily(_req: NextRequest, familyId: string) {
  const user = await requireSession();
  const membership = await prisma.familyMember.findUnique({
    where: { familyId_userId: { familyId, userId: user.id } },
  });
  if (!membership) throw new Error("Forbidden");
  const family = await prisma.family.findUnique({ where: { id: familyId } });
  if (!family) throw new Error("Family not found");
  return { user, family, role: membership.role };
}
