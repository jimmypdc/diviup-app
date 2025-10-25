"use client";

import type { ReactNode } from "react";
import { SessionProvider } from "next-auth/react";
import { UserMenu } from "@/components/auth/UserMenu";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <div className="min-h-screen">
        <header className="border-b bg-white/60 backdrop-blur">
          <div className="mx-auto flex max-w-7xl items-center px-6 py-4">
            <div className="font-semibold">Diviup — Dashboard</div>
            <UserMenu />
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-6 py-6">{children}</main>
      </div>
    </SessionProvider>
  );
}
