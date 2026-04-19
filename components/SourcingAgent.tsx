"use client";

import { useState, useTransition } from "react";
import { Sparkles, Search, Loader2, Copy, CheckCheck } from "lucide-react";
import { generateSourcingPlanAction } from "@/app/actions";
import type { SourcingPlan } from "@/lib/ai/sourcing";

export function SourcingAgent({ aiEnabled }: { aiEnabled: boolean }) {
  const [product, setProduct] = useState("");
  const [quantity, setQuantity] = useState("");
  const [destination, setDestination] = useState("Kuwait");
  const [budget, setBudget] = useState("");
  const [extra, setExtra] = useState("");
  const [plan, setPlan] = useState<SourcingPlan | null>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  function run() {
    if (!product.trim()) return;
    setError(null);
    startTransition(async () => {
      try {
        const result = await generateSourcingPlanAction({
          targetProduct: product,
          quantity: quantity || undefined,
          destination: destination || undefined,
          budget: budget || undefined,
          extraConstraints: extra || undefined,
        });
        setPlan(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      }
    });
  }

  function copy(text: string, id: string) {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 1500);
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold">
          <Sparkles size={18} className="text-red-600" />
          Describe the product you need
        </h2>
        <div className="grid grid-cols-2 gap-3">
          <label className="col-span-2 text-sm">
            <span className="mb-1 block font-medium">Target product / spec</span>
            <textarea
              value={product}
              onChange={(e) => setProduct(e.target.value)}
              rows={3}
              placeholder="e.g. AAC cutting wire, OD 360mm, diamond-tipped, for 500 m³/day line"
              className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
            />
          </label>
          <label className="text-sm">
            <span className="mb-1 block font-medium">Quantity</span>
            <input
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="e.g. 50 PCS, or one full line"
              className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
            />
          </label>
          <label className="text-sm">
            <span className="mb-1 block font-medium">Destination</span>
            <input
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
            />
          </label>
          <label className="text-sm">
            <span className="mb-1 block font-medium">Budget hint (optional)</span>
            <input
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder="e.g. under 10k USD"
              className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
            />
          </label>
          <label className="text-sm">
            <span className="mb-1 block font-medium">Extra constraints</span>
            <input
              value={extra}
              onChange={(e) => setExtra(e.target.value)}
              placeholder="e.g. CE certified, Gulf climate adapted"
              className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
            />
          </label>
        </div>
        <div className="mt-4 flex items-center justify-between">
          <div className="text-xs text-zinc-500">
            {!aiEnabled
              ? "⚠ Set ANTHROPIC_API_KEY in .env to enable AI features"
              : "Claude will generate a sourcing strategy — platforms, regions, queries, and supplier archetypes to target."}
          </div>
          <button
            type="button"
            onClick={run}
            disabled={pending || !aiEnabled || !product.trim()}
            className="flex items-center gap-2 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
          >
            {pending ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Search size={16} />
            )}
            Generate plan
          </button>
        </div>
      </section>

      {error ? (
        <div className="rounded-md bg-red-50 p-3 text-sm text-red-800">
          {error}
        </div>
      ) : null}

      {plan ? (
        <>
          <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
            <h2 className="mb-3 text-lg font-semibold">
              Normalized: {plan.targetProduct}
            </h2>
            <p className="mb-3 text-sm text-zinc-700">{plan.normalizedSpec}</p>
            <div className="grid grid-cols-3 gap-3">
              <Info label="HS Code hypothesis" value={plan.hsCodeHypothesis ?? "—"} mono />
              <Info label="Likely regions" value={plan.mainlandRegions.join(", ")} />
              <Info
                label="Est. total range"
                value={plan.totalEstimatedPriceRange}
              />
            </div>
          </section>

          <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
            <h2 className="mb-3 text-lg font-semibold">Search queries (copy & paste)</h2>
            <div className="space-y-2">
              {plan.searchQueries.map((q, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2 rounded-md border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm"
                >
                  <span className="rounded bg-zinc-200 px-2 py-0.5 text-xs font-medium">
                    {q.platform}
                  </span>
                  <span className="rounded bg-zinc-100 px-2 py-0.5 text-[10px] uppercase text-zinc-600">
                    {q.language}
                  </span>
                  <code className="flex-1 font-mono text-xs">{q.query}</code>
                  <button
                    type="button"
                    onClick={() => copy(q.query, `q-${i}`)}
                    className="rounded p-1 text-zinc-500 hover:bg-white"
                  >
                    {copied === `q-${i}` ? (
                      <CheckCheck size={14} className="text-green-600" />
                    ) : (
                      <Copy size={14} />
                    )}
                  </button>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
            <h2 className="mb-3 text-lg font-semibold">Supplier archetypes</h2>
            <div className="space-y-3">
              {plan.candidateArchetypes.map((c, i) => (
                <div
                  key={i}
                  className="rounded-lg border border-zinc-200 bg-zinc-50 p-4"
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold">{c.archetype}</h3>
                    <span className="rounded bg-white px-2 py-0.5 text-xs">
                      {c.region}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <Info label="Price range" value={c.estimatedPriceRange} />
                    <Info label="Lead time" value={c.leadTimeEstimate} />
                    <Info label="MOQ" value={c.moqEstimate} />
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <div className="mb-1 font-semibold text-zinc-700">
                        Platforms
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {c.platformsToCheck.map((p, j) => (
                          <span
                            key={j}
                            className="rounded bg-white px-2 py-0.5 text-[10px]"
                          >
                            {p}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="mb-1 font-semibold text-zinc-700">
                        Specs to request
                      </div>
                      <ul className="text-zinc-600">
                        {c.specsToAskFor.map((s, j) => (
                          <li key={j}>— {s}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <div className="mb-1 font-semibold text-green-700">
                        Due diligence
                      </div>
                      <ul className="text-zinc-600">
                        {c.dueDiligenceSteps.map((s, j) => (
                          <li key={j}>— {s}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <div className="mb-1 font-semibold text-red-700">
                        Red flags
                      </div>
                      <ul className="text-zinc-600">
                        {c.redFlagsToWatch.map((s, j) => (
                          <li key={j}>— {s}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
              <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-zinc-500">
                Negotiation tips
              </h2>
              <ul className="space-y-1 text-sm text-zinc-700">
                {plan.negotiationTips.map((t, i) => (
                  <li key={i}>— {t}</li>
                ))}
              </ul>
            </section>
            <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
              <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-zinc-500">
                Quality gates before payment
              </h2>
              <ul className="space-y-1 text-sm text-zinc-700">
                {plan.qualityGates.map((t, i) => (
                  <li key={i}>— {t}</li>
                ))}
              </ul>
            </section>
          </div>
        </>
      ) : null}
    </div>
  );
}

function Info({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="rounded border border-zinc-200 bg-white p-2">
      <div className="text-[10px] font-semibold uppercase tracking-wide text-zinc-500">
        {label}
      </div>
      <div
        className={`mt-0.5 text-xs ${mono ? "font-mono" : "font-semibold"} text-zinc-900`}
      >
        {value}
      </div>
    </div>
  );
}
