// lib/nextauth.ts
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import type { NextAuthOptions } from "next-auth";
import EmailProvider from "next-auth/providers/email";
import nodemailer from "nodemailer";
import { prisma } from "./db";

// Mailhog (dev) transport — no auth
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "localhost",
  port: Number(process.env.SMTP_PORT || 1025),
  secure: false,
  ignoreTLS: true,
});

// Ensure user has a primary family; create if missing
async function ensurePrimaryFamily(userId: string, email?: string | null, name?: string | null) {
  const existing = await prisma.familyMember.findFirst({
    where: { userId },
    include: { family: true },
  });
  if (existing) return { familyId: existing.familyId, role: existing.role };

  const fam = await prisma.family.create({
    data: {
      name: `${name ?? "Family"} (${email ?? "member"})`,
      members: { create: { userId, role: "parent" } },
    },
    select: { id: true },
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
        const { host } = new URL(url);
        const result = await transporter.sendMail({
          to: identifier,
          from: process.env.EMAIL_FROM || "noreply@diviup.local",
          subject: "Finish setting up your Diviup account",
          text: `Finish setup:\n${url}\n\nThis link expires in 15 minutes.`,
          html: `
            <div style="font-family:system-ui,Segoe UI,Roboto,Helvetica,Arial,sans-serif;padding:24px">
              <h2>Finish account setup</h2>
              <p>Click the button below to complete your sign-in and set up your account.</p>
              <p><a href="${url}" style="display:inline-block;background:#111;color:#fff;padding:10px 16px;border-radius:10px;text-decoration:none">Finish setup</a></p>
              <p style="color:#687076;font-size:12px">This link expires in 15 minutes. If you didn’t request it, you can ignore this message.</p>
              <p style="color:#687076;font-size:12px">${host}</p>
            </div>
          `,
        });
        if (!result.accepted?.length) throw new Error("Email not sent");
      },
    }),
  ],
  events: {
    async createUser({ user }) {
      await ensurePrimaryFamily(user.id, user.email, user.name);
    },
  },
  callbacks: {
    async jwt({ token, user }) {
      // First sign-in (user defined) or if family missing: ensure family and stamp JWT
      if (user?.id || !token.familyId) {
        const info = await ensurePrimaryFamily(user?.id ?? (token.sub as string), user?.email ?? null, user?.name ?? null);
        token.familyId = info.familyId;
        token.role = info.role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.sub) session.user.id = token.sub;
      (session as any).familyId = token.familyId as string | undefined;
      (session as any).role = token.role as string | undefined;
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};
