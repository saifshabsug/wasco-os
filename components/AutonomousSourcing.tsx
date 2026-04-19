"use client";

import { useState, useTransition } from "react";
import { Loader2, Bot, ChevronDown, ChevronUp } from "lucide-react";
import { runAutonomousSourcingAction } from "@/app/actions";
import type { AutonomousSourcingResult, AgentStep } from "@/lib/ai/autonomous-sourcing";

export function AutonomousSourcing({ aiEnabled }: { aiEnabled: boolean }) {
  const [brief, setBrief] = useState("");
  const [result, setResult] = useState<AutonomousSourcingResult | null>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [showTrace, setShowTrace] = useState(false);

  function run() {
    if (!brief.trim()) return;
    setError(null);
    startTransition(async () => {
      try {
        const r = await runAutonomousSourcingAction(brief);
        setResult(r);
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      }
    });
  }

  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
      <h2 className="mb-2 flex items-center gap-2 text-lg font-semibold">
        <Bot size={18} className="text-red-600" /> Autonomous sourcing agent
      </h2>
      <p className="mb-3 text-xs text-zinc-500">
        Claude runs a tool-use loop. It checks your internal supplier DB first,
        looks up past deal prices, optionally hits scraper providers, and
        returns a recommendation with next actions.
      </p>
      <textarea
        value={brief}
        onChange={(e) => setBrief(e.target.value)}
        rows={3}
        placeholder="Describe what you need. E.g. 'I need frictional wheels for AAC cutting, OD 360mm x ID 170mm x 80mm thick, 50 pcs, destination Kuwait. Budget under $10k.'"
        className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
      />
      <div className="mt-3 flex items-center justify-between">
        <span className="text-xs text-zinc-500">
          {result
            ? `~${result.totalTokens.toLocaleString()} tokens used`
            : "Uses multiple Claude calls — may take 20-40 seconds"}
        </span>
        <button
          type="button"
          onClick={run}
          disabled={pending || !aiEnabled || !brief.trim()}
          className="flex items-center gap-2 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
        >
          {pending ? (
            <Loader2 size={14} className="animate-spin" />
          ) : (
            <Bot size={14} />
          )}
          Run agent
        </button>
      </div>

      {error ? (
        <div className="mt-3 rounded-md bg-red-50 p-3 text-sm text-red-800">
          {error}
        </div>
      ) : null}

      {result ? (
        <div className="mt-4 space-y-4">
          <div className="rounded-lg border border-green-200 bg-green-50 p-4">
            <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-green-800">
              Agent recommendation
            </div>
            <p className="whitespace-pre-wrap text-sm text-zinc-800">
              {result.finalAnswer}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowTrace((s) => !s)}
            className="flex items-center gap-1 rounded-md border border-zinc-300 px-3 py-1.5 text-xs text-zinc-700 hover:bg-zinc-50"
          >
            {showTrace ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
            {showTrace ? "Hide" : "Show"} tool trace ({result.steps.filter((s) => s.type === "tool_use").length} calls)
          </button>
          {showTrace ? (
            <div className="space-y-2">
              {result.steps.map((s, i) => (
                <StepRow key={i} step={s} />
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

function StepRow({ step }: { step: AgentStep }) {
  if (step.type === "text") {
    return (
      <div className="rounded-md bg-zinc-50 p-3 text-xs text-zinc-600">
        <div className="mb-1 font-semibold uppercase tracking-wide">Thinking</div>
        <p className="line-clamp-3">{step.text}</p>
      </div>
    );
  }
  if (step.type === "tool_use") {
    return (
      <div className="rounded-md border border-blue-200 bg-blue-50 p-3 text-xs">
        <div className="mb-1 font-semibold text-blue-700">
          → {step.tool}
        </div>
        <pre className="overflow-x-auto font-mono text-[10px] text-blue-900">
          {JSON.stringify(step.input, null, 2)}
        </pre>
      </div>
    );
  }
  // tool_result
  return (
    <div className="rounded-md border border-zinc-200 bg-white p-3 text-xs">
      <div className="mb-1 font-semibold text-zinc-700">
        ← {step.tool} result
      </div>
      <pre className="max-h-48 overflow-auto font-mono text-[10px] text-zinc-600">
        {typeof step.output === "string"
          ? step.output
          : JSON.stringify(step.output, null, 2)}
      </pre>
    </div>
  );
}
