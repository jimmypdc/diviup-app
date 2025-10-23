"use client";
import { useState } from "react";

export default function SignInPage() {
  const [email, setEmail] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/auth/signin/email", { method: "POST", body: JSON.stringify({ email }) });
  }
  return (
    <div className="mx-auto max-w-md px-6 py-16">
      <h1 className="text-2xl font-bold">Sign in</h1>
      <p className="text-sm text-slate-600 mt-2">We’ll email you a magic link.</p>
      <form onSubmit={submit} className="mt-6 space-y-3">
        <input
          className="w-full rounded-xl border border-slate-300 px-4 py-2"
          placeholder="you@email.com"
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
        />
        <button className="btn-primary w-full" type="submit">Send magic link</button>
      </form>
    </div>
  );
}
