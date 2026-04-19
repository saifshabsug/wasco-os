"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, AlertTriangle, CheckCircle2, Loader2 } from "lucide-react";
import { runSupplierRiskAnalysisAction } from "@/app/actions";
import type { RiskAnalysis } from "@/lib/ai/risk-scoring";

function scoreColor(score: number) {
  if (score <= 25) return "text-green-700 bg-green-100";
  if (score <= 50) return "text-amber-700 bg-amber-100";
  if (score <= 75) return "text-orange-700 bg-orange-100";
  return "text-red-700 bg-red-100";
}

const RECOMMENDATION_LABEL: Record<string, string> = {
  proceed: "Proceed",
  proceed_with_caution: "Proceed with caution",
  request_more_info: "Request more info",
  avoid: "Avoid",
};

export function SupplierRiskPanel({
  supplierId,
  supplierName,
  initialAnalysis,
  analyzedAt,
  aiEnabled,
}: {
  supplierId: string;
  supplierName: string;
  initialAnalysis: RiskAnalysis | null;
  analyzedAt: Date | null;
  aiEnabled: boolean;
}) {
  const router = useRouter();
  const [analysis, setAnalysis] = useState<RiskAnalysis | null>(initialAnalysis);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [lastRun, setLastRun] = useState<Date | null>(analyzedAt);

  function run() {
    setError(null);
    startTransition(async () => {
      try {
        const result = await runSupplierRiskAnalysisAction(supplierId);
        setAnalysis(result);
        setLastRun(new Date());
        router.refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      }
    });
  }

  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <Sparkles size={18} className="text-red-600" /> AI Risk Analysis
          </h2>
          <p className="text-xs text-zinc-500">
            Claude reviews the supplier profile and flags risk signals before you pay.
          </p>
        </div>
        <button
          type="button"
          onClick={run}
          disabled={pending || !aiEnabled}
          className="flex items-center gap-2 rounded-md bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
          title={!aiEnabled ? "Set ANTHROPIC_API_KEY in .env to enable" : ""}
        >
          {pending ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
          {analysis ? "Re-analyze" : "Analyze"}
        </button>
      </div>

      {!aiEnabled ? (
        <div className="rounded-md bg-amber-50 p-3 text-xs text-amber-800">
          AI features disabled: add <code>ANTHROPIC_API_KEY</code> to{" "}
          <code>app/.env</code> and restart the dev server.
        </div>
      ) : null}

      {error ? (
        <div className="mb-3 rounded-md bg-red-50 p-3 text-xs text-red-800">
          {error}
        </div>
      ) : null}

      {analysis ? (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div
              className={`rounded-lg p-3 ${scoreColor(analysis.score)}`}
            >
              <div className="text-xs font-semibold uppercase tracking-wide">
                Risk score
              </div>
              <div className="mt-1 text-2xl font-bold">{analysis.score}/100</div>
            </div>
            <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3">
              <div className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                Trust level
              </div>
              <div className="mt-1 text-lg font-bold">{analysis.trustLevel}</div>
            </div>
            <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3">
              <div className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                Recommendation
              </div>
              <div className="mt-1 text-sm font-bold">
                {RECOMMENDATION_LABEL[analysis.recommendation] ??
                  analysis.recommendation}
              </div>
            </div>
          </div>

          <div className="rounded-lg bg-zinc-50 p-3 text-sm text-zinc-700">
            <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-zinc-500">
              Rationale
            </div>
            <p className="whitespace-pre-wrap">{analysis.rationale}</p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <h3 className="mb-2 flex items-center gap-1 text-sm font-semibold text-green-700">
                <CheckCircle2 size={14} /> Green flags
              </h3>
              <ul className="space-y-1 text-sm text-zinc-700">
                {analysis.greenFlags.length === 0 ? (
                  <li className="text-zinc-400">None identified.</li>
                ) : (
                  analysis.greenFlags.map((f, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="text-green-600">•</span>
                      <span>{f}</span>
                    </li>
                  ))
                )}
              </ul>
            </div>
            <div>
              <h3 className="mb-2 flex items-center gap-1 text-sm font-semibold text-red-700">
                <AlertTriangle size={14} /> Red flags
              </h3>
              <ul className="space-y-1 text-sm text-zinc-700">
                {analysis.redFlags.length === 0 ? (
                  <li className="text-zinc-400">None identified.</li>
                ) : (
                  analysis.redFlags.map((f, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="text-red-600">•</span>
                      <span>{f}</span>
                    </li>
                  ))
                )}
              </ul>
            </div>
          </div>

          {analysis.questionsToAsk.length > 0 ? (
            <div className="rounded-lg border border-blue-200 bg-blue-50 p-3">
              <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-blue-800">
                Questions to ask {supplierName}
              </div>
              <ul className="space-y-1 text-sm text-blue-900">
                {analysis.questionsToAsk.map((q, i) => (
                  <li key={i}>— {q}</li>
                ))}
              </ul>
            </div>
          ) : null}

          {lastRun ? (
            <div className="text-right text-[10px] text-zinc-400">
              Analyzed {new Date(lastRun).toLocaleString()}
            </div>
          ) : null}
        </div>
      ) : !pending ? (
        <div className="rounded-md bg-zinc-50 p-6 text-center text-sm text-zinc-500">
          No analysis yet. Click <strong>Analyze</strong> to get an AI risk
          assessment based on the supplier profile.
        </div>
      ) : null}
    </section>
  );
}
