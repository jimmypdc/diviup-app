"use client"; // 👈 required so hooks like useSession() work

import { useMemo } from "react";
import { useSession, signOut } from "next-auth/react";
import Link from "next/link";

export function UserMenu() {
  const { data } = useSession();
  const user = data?.user;

  const initials = useMemo(() => {
    const n = (user?.name || user?.email || "?").trim();
    return (
      n
        .split(/[^\p{L}\p{N}]+/u)
        .filter(Boolean)
        .slice(0, 2)
        .map((s) => s[0]?.toUpperCase())
        .join("") || "?"
    );
  }, [user?.name, user?.email]);

  return (
    <div className="ml-auto flex items-center gap-3">
      <div className="flex items-center gap-2">
        <div className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-white text-sm">
          {initials}
        </div>
        <div className="hidden sm:block">
          <div className="text-sm font-medium leading-4">
            {user?.name || user?.email}
          </div>
          <div className="text-xs text-slate-500 truncate max-w-[220px]">
            {user?.email}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Link
          href="/dashboard/profile"
          className="rounded-xl border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-50"
        >
          My Profile
        </Link>
        <button
          onClick={() => signOut({ callbackUrl: "/signin" })}
          className="rounded-xl bg-slate-900 px-3 py-1.5 text-sm text-white hover:bg-slate-800"
        >
          Sign out
        </button>
      </div>
    </div>
  );
}
