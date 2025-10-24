import { NextRequest, NextResponse } from "next/server";
import type { ZodSchema } from "zod";
import { getToken } from "next-auth/jwt";
import { prisma } from "@/lib/db";

export type GuardContext = {
  userId: string;
  familyId: string;
  role: string | null;
  token: any;
};

export function withFamilyGuard<TInput extends ZodSchema<any>>(
  opts: {
    bodySchema?: TInput;                           // validate and parse req.json()
    familyFromParams?: (params: Record<string,string>) => string | null;
    requireBody?: boolean;
  },
  handler: (args: {
    req: NextRequest;
    input: TInput extends ZodSchema<infer I> ? I : unknown;
    ctx: GuardContext;
    params: Record<string,string>;
  }) => Promise<NextResponse>
) {
  return async function(req: NextRequest, paramsObj: { params: Record<string,string> } = { params: {} }) {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token?.sub) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    // Parse body if schema provided
    let input: any = undefined;
    if (opts.bodySchema) {
      const raw = await req.text();
      if (!raw) {
        if (opts.requireBody) return NextResponse.json({ error: "Missing body" }, { status: 400 });
        input = {} as any;
      } else {
        let json: any;
        try { json = JSON.parse(raw); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
        input = opts.bodySchema.parse(json);
      }
    }

    // Resolve familyId: body → params → JWT
    let familyId: string | null = null;
    if (input && typeof (input as any).familyId === "string") familyId = (input as any).familyId;
    if (!familyId && opts.familyFromParams) familyId = opts.familyFromParams(paramsObj.params);
    if (!familyId && token.familyId) familyId = token.familyId as string;
    if (!familyId) return NextResponse.json({ error: "familyId required" }, { status: 400 });

    // Verify membership
    const membership = await prisma.familyMember.findUnique({
      where: { familyId_userId: { familyId, userId: token.sub as string } },
    });
    if (!membership) return NextResponse.json({ error: "Forbidden: not a member of this family" }, { status: 403 });

    const ctx: GuardContext = { userId: token.sub as string, familyId, role: membership.role, token };
    return handler({ req, input, ctx, params: paramsObj.params });
  };
}

/** Ensure Prisma queries include familyId in the WHERE. */
export function scopeByFamily<T extends { where?: any }>(args: T, familyId: string): T {
  return { ...args, where: { ...(args as any).where, familyId } };
}
