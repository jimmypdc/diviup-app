// src/app/layout.tsx
import "@/app/globals.css";
import type { Metadata } from "next";
import { Inter } from "next/font/google";  // Optional: ui-sans-serif fallback in globals.css
import { Providers } from "@/components/shared/providers";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Diviup — Co-Parenting Made Easier",
  description: "Shared calendar, secure messages, expense splits, and OFWpay.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.className} min-h-dvh bg-background text-foreground antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}