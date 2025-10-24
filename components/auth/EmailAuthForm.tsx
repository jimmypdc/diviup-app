"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function EmailAuthForm({
  mode,
  callbackUrl = "/dashboard",
}: {
  mode: "signin" | "signup";
  callbackUrl?: string;
}) {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const label = mode === "signup" ? "Create account" : "Send magic link";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      // NextAuth will create a user automatically on first verification
      await signIn("email", {
        email,
        redirect: true,
        callbackUrl,
      });
      setSent(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <Input
        placeholder="you@email.com"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        autoFocus
      />
      <Button disabled={loading} className="w-full" type="submit">
        {loading ? "Sending..." : label}
      </Button>
      {sent && (
        <p className="text-xs text-slate-600">
          Check your inbox for the link. In dev, open Mailhog at http://localhost:8025.
        </p>
      )}
    </form>
  );
}
