// lib/nextauth.ts
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import type { NextAuthOptions } from "next-auth";
import EmailProvider from "next-auth/providers/email";
import { prisma } from "./db";
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "localhost",
  port: Number(process.env.SMTP_PORT || 1025),
  // IMPORTANT: do NOT pass `auth` for Mailhog
  secure: false,
  ignoreTLS: true, // Mailhog is plaintext SMTP
});

async function ensurePrimaryFamily(userId: string, email?: string | null, name?: string | null) {
  // If the user already belongs to a family, return it
  const existing = await prisma.familyMember.findFirst({
    where: { userId },
    include: { family: true },
  });
  if (existing) {
    return { familyId: existing.familyId, role: existing.role };
  }

  // Otherwise create a new Family and add this user as a parent
  const fam = await prisma.family.create({
    data: {
      name: `${name ?? "Family"} (${email ?? "member"})`,
      members: {
        create: { userId, role: "parent" },
      },
    },
  });

  return { familyId: fam.id, role: "parent" };
}

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  pages: { verifyRequest: "/verify-request" },
  providers: [
    EmailProvider({
      from: process.env.EMAIL_FROM || "noreply@diviup.local",
      maxAge: 60 * 15,
      async sendVerificationRequest({ identifier, url }) {
        const res = await transporter.sendMail({
          to: identifier,
          from: process.env.EMAIL_FROM || "noreply@diviup.local",
          subject: "Sign in to Diviup",
          text: `Click to sign in: ${url}`,
          html: `<p>Click to sign in:</p><p><a href="${url}">${url}</a></p>`,
        });
        if (!res.accepted?.length) throw new Error("Email not sent");
      },
    }),
  ],
  events: {
    // Fires only when a brand-new DB user is created by the adapter
    async createUser({ user }) {
      // Best-effort bootstrap; if it races, the signIn callback below will still ensure it.
      await ensurePrimaryFamily(user.id, user.email, user.name);
    },
  },
  callbacks: {
    // Put familyId + role on the JWT every sign-in
    async jwt({ token, user, trigger }) {
      // When user exists (first sign-in) or on explicit refresh, make sure we have family in token
      if ((user && user.id) || trigger === "signIn") {
        const uid = user?.id ?? token.sub!;
        const info = await ensurePrimaryFamily(uid, user?.email ?? null, user?.name ?? null);
        token.familyId = info.familyId;
        token.role = info.role;
      }
      return token;
    },
    // Expose to the session object for client components
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub as string;
        (session as any).familyId = token.familyId as string | undefined;
        (session as any).role = token.role as string | undefined;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};