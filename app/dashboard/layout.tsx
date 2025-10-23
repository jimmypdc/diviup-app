import type { ReactNode } from "react";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="border-b bg-white/60 backdrop-blur">
        <div className="mx-auto max-w-7xl px-6 py-4 font-semibold">Diviup — Dashboard</div>
      </header>
      <main className="mx-auto max-w-7xl px-6 py-6">{children}</main>
    </div>
  );
}
