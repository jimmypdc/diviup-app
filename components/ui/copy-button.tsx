"use client";

import { useState } from "react";

export function CopyButton({ value, className }: { value: string; className?: string }) {
  const [copied, setCopied] = useState(false);

  async function onCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      // ignore
    }
  }

  return (
    <button
      type="button"
      onClick={onCopy}
      className={`rounded-xl border px-3 py-1.5 text-sm hover:bg-slate-50 ${className ?? ""}`}
      aria-label="Copy invite code"
    >
      {copied ? "Copied!" : "Copy"}
    </button>
  );
}
