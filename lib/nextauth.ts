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
  secret: process.env.NEXTAUTH_SECRET,
};
