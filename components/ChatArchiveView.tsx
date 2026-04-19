"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Sparkles, Trash2 } from "lucide-react";
import {
  analyzeChatArchiveAction,
  deleteChatArchiveAction,
} from "@/app/actions";
import type { ChatExtraction } from "@/lib/ai/chats";

export function ChatArchiveView({
  archiveId,
  aiEnabled,
  initialExtraction,
}: {
  archiveId: string;
  aiEnabled: boolean;
  initialExtraction: ChatExtraction | null;
}) {
  const router = useRouter();
  const [extraction, setExtraction] = useState<ChatExtraction | null>(
    initialExtraction
  );
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function analyze() {
    setError(null);
    startTransition(async () => {
      try {
        const result = await analyzeChatArchiveAction(archiveId);
        setExtraction(result);
        router.refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      }
    });
  }

  function remove() {
    if (!confirm("Delete this chat archive?")) return;
    startTransition(async () => {
      await deleteChatArchiveAction(archiveId);
      router.push("/chats");
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={analyze}
          disabled={pending || !aiEnabled}
          className="flex items-center gap-2 rounded-md bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
        >
          {pending ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
          {extraction ? "Re-analyze" : "Analyze with AI"}
        </button>
        <button
          type="button"
          onClick={remove}
          className="flex items-center gap-2 rounded-md border border-red-200 bg-white px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50"
        >
          <Trash2 size={14} /> Delete
        </button>
      </div>

      {error ? (
        <div className="rounded-md bg-red-50 p-3 text-sm text-red-800">
          {error}
        </div>
      ) : null}

      {extraction ? (
        <div className="space-y-4">
          <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
            <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-zinc-500">
              Summary
            </h2>
            <p className="text-sm text-zinc-800">{extraction.summary}</p>
            <div className="mt-3 flex gap-3 text-xs text-zinc-500">
              <span>Language: {extraction.detectedLanguage}</span>
              <span>Participants: {extraction.participants.join(", ") || "—"}</span>
            </div>
          </section>

          {extraction.products.length > 0 ? (
            <section className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
              <div className="border-b border-zinc-200 px-5 py-3">
                <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
                  Products discussed
                </h2>
              </div>
              <table className="w-full text-xs">
                <thead className="bg-zinc-50 text-left uppercase tracking-wide text-zinc-500">
                  <tr>
                    <th className="px-4 py-2">Product</th>
                    <th className="px-4 py-2">Spec</th>
                    <th className="px-4 py-2">Qty</th>
                    <th className="px-4 py-2">Unit Price</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {extraction.products.map((p, i) => (
                    <tr key={i}>
                      <td className="px-4 py-2 font-medium">{p.name}</td>
                      <td className="px-4 py-2 text-zinc-600">{p.spec ?? "—"}</td>
                      <td className="px-4 py-2 text-zinc-600">{p.quantity ?? "—"}</td>
                      <td className="px-4 py-2 font-mono text-zinc-600">
                        {p.unitPrice ?? "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          ) : null}

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <ListPanel title="Agreements" items={extraction.agreements} tone="green" />
            <ListPanel title="Open questions" items={extraction.openQuestions} tone="blue" />
            <ListPanel title="Risk flags" items={extraction.risksFlags} tone="red" />
            <ListPanel
              title="Next steps"
              items={extraction.suggestedNextSteps}
              tone="neutral"
            />
          </div>
        </div>
      ) : (
        <div className="rounded-md bg-zinc-50 p-6 text-center text-sm text-zinc-500">
          No analysis yet. Click <strong>Analyze with AI</strong> to extract
          summary, products, agreements, and risk flags.
        </div>
      )}
    </div>
  );
}

function ListPanel({
  title,
  items,
  tone,
}: {
  title: string;
  items: string[];
  tone: "green" | "blue" | "red" | "neutral";
}) {
  const color =
    tone === "green"
      ? "text-green-700"
      : tone === "blue"
        ? "text-blue-700"
        : tone === "red"
          ? "text-red-700"
          : "text-zinc-700";
  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
      <h3 className={`mb-2 text-sm font-semibold uppercase tracking-wide ${color}`}>
        {title}
      </h3>
      <ul className="space-y-1 text-sm text-zinc-700">
        {items.length === 0 ? (
          <li className="text-zinc-400">None identified.</li>
        ) : (
          items.map((it, i) => <li key={i}>— {it}</li>)
        )}
      </ul>
    </section>
  );
}
