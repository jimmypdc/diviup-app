import { PrismaAdapter } from "@next-auth/prisma-adapter";
import type { NextAuthOptions } from "next-auth";
import EmailProvider from "next-auth/providers/email";
import { prisma } from "./db";

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  pages: { verifyRequest: "/verify-request" },
  providers: [
    EmailProvider({
      server: {
        host: process.env.SMTP_HOST!,
        port: Number(process.env.SMTP_PORT || 587),
        auth: { user: process.env.SMTP_USER!, pass: process.env.SMTP_PASS! },
      },
      from: process.env.EMAIL_FROM || "noreply@diviup.com",
      maxAge: 60 * 15,
    }),
  ],
  secret: process.env.NEXTAUTH_SECRET,
};
