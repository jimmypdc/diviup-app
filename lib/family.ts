// lib/family.ts
import { getServerSession } from "next-auth";
import { authOptions } from "./nextauth";

export async function getSessionFamily() {
  const session = await getServerSession(authOptions);
  const familyId = (session as any)?.familyId as string | undefined;
  return { session, familyId };
}
