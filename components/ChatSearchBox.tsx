"use client";

import { useState, useTransition } from "react";
import { Search, Sparkles, Loader2 } from "lucide-react";
import { searchChatsAction } from "@/app/actions";

export function ChatSearchBox({ aiEnabled }: { aiEnabled: boolean }) {
  const [query, setQuery] = useState("");
  const [answer, setAnswer] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function run() {
    if (!query.trim()) return;
    setError(null);
    startTransition(async () => {
      try {
        const result = await searchChatsAction(query);
        setAnswer(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      }
    });
  }

  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
      <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">
        <Sparkles size={18} className="text-red-600" /> AI search over all chats
      </h2>
      <div className="flex items-center gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") run();
          }}
          placeholder='e.g. "show me chats about AAC autoclave pressure specs"'
          className="flex-1 rounded-md border border-zinc-300 px-3 py-2 text-sm"
        />
        <button
          type="button"
          onClick={run}
          disabled={pending || !aiEnabled || !query.trim()}
          className="flex items-center gap-2 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
        >
          {pending ? <Loader2 size={14} className="animate-spin" /> : <Search size={14} />}
          Search
        </button>
      </div>

      {error ? (
        <div className="mt-3 rounded-md bg-red-50 p-3 text-xs text-red-800">
          {error}
        </div>
      ) : null}

      {answer ? (
        <div className="mt-4 whitespace-pre-wrap rounded-md bg-zinc-50 p-4 text-sm text-zinc-800">
          {answer}
        </div>
      ) : null}

      {!aiEnabled ? (
        <div className="mt-3 rounded-md bg-amber-50 p-3 text-xs text-amber-800">
          AI features disabled: set <code>ANTHROPIC_API_KEY</code> in <code>app/.env</code>.
        </div>
      ) : null}
    </section>
  );
}
