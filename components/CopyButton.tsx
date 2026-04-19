"use client";

import { useState } from "react";
import { Copy, CheckCheck } from "lucide-react";

export function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  function copy() {
    const full = typeof window !== "undefined"
      ? new URL(text, window.location.origin).toString()
      : text;
    navigator.clipboard.writeText(full);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  }
  return (
    <button
      type="button"
      onClick={copy}
      className="rounded p-1 text-blue-700 hover:bg-blue-100"
      title="Copy full URL"
    >
      {copied ? <CheckCheck size={14} className="text-green-600" /> : <Copy size={14} />}
    </button>
  );
}
