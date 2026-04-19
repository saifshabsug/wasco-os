"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Save, Trash2 } from "lucide-react";
import {
  saveOrderCostAction,
  deleteOrderCostAction,
} from "@/app/actions";
import type { OrderCostRecord, CostCategory } from "@/lib/costs-shared";
import { COST_CATEGORIES, COST_LABEL } from "@/lib/costs-shared";

type SupplierOption = { id: string; name: string };

export function OrderCostsEditor({
  documentId,
  costs,
  suppliers,
  revenue,
}: {
  documentId: string;
  costs: OrderCostRecord[];
  suppliers: SupplierOption[];
  revenue: number;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState<CostCategory>("supplier");
  const [supplierId, setSupplierId] = useState("");
  const [amount, setAmount] = useState(0);
  const [description, setDescription] = useState("");
  const [incurredAt, setIncurredAt] = useState(
    new Date().toISOString().slice(0, 10)
  );

  const totalCosts = costs.reduce((s, c) => s + c.amount, 0);
  const profit = revenue - totalCosts;
  const margin = revenue > 0 ? (profit / revenue) * 100 : 0;

  function add() {
    if (!amount) return;
    startTransition(async () => {
      await saveOrderCostAction({
        documentId,
        category,
        amount: Number(amount),
        description: description || undefined,
        supplierId: supplierId || undefined,
        incurredAt: new Date(incurredAt),
      });
      setAmount(0);
      setDescription("");
      setSupplierId("");
      setOpen(false);
      router.refresh();
    });
  }

  function remove(id: string) {
    if (!confirm("Delete this cost entry?")) return;
    startTransition(async () => {
      await deleteOrderCostAction(id, documentId);
      router.refresh();
    });
  }

  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Order Costs &amp; P&amp;L</h2>
          <p className="text-xs text-zinc-500">
            Track what you spent on this order. Profit = revenue − costs.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="flex items-center gap-1 rounded-md border border-zinc-300 px-3 py-1.5 text-sm hover:bg-zinc-50"
        >
          <Plus size={14} /> {open ? "Cancel" : "Add cost"}
        </button>
      </div>

      <div className="mb-4 grid grid-cols-3 gap-3">
        <Metric label="Revenue" value={revenue} tone="neutral" />
        <Metric label="Costs" value={totalCosts} tone="neutral" />
        <Metric
          label={`Profit (${margin.toFixed(1)}%)`}
          value={profit}
          tone={profit >= 0 ? "positive" : "negative"}
        />
      </div>

      {open ? (
        <div className="mb-4 rounded-lg border border-zinc-200 bg-zinc-50 p-3">
          <div className="grid grid-cols-4 gap-2">
            <label className="text-xs">
              <span className="mb-1 block font-medium">Category</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CostCategory)}
                className="w-full rounded border border-zinc-300 px-2 py-1.5 text-sm"
              >
                {COST_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {COST_LABEL[c]}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs">
              <span className="mb-1 block font-medium">Supplier (opt.)</span>
              <select
                value={supplierId}
                onChange={(e) => setSupplierId(e.target.value)}
                className="w-full rounded border border-zinc-300 px-2 py-1.5 text-sm"
              >
                <option value="">—</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs">
              <span className="mb-1 block font-medium">Amount (USD)</span>
              <input
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="w-full rounded border border-zinc-300 px-2 py-1.5 text-right font-mono text-sm"
              />
            </label>
            <label className="text-xs">
              <span className="mb-1 block font-medium">Incurred at</span>
              <input
                type="date"
                value={incurredAt}
                onChange={(e) => setIncurredAt(e.target.value)}
                className="w-full rounded border border-zinc-300 px-2 py-1.5 text-sm"
              />
            </label>
            <label className="col-span-4 text-xs">
              <span className="mb-1 block font-medium">Description</span>
              <input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Air freight to Kuwait"
                className="w-full rounded border border-zinc-300 px-2 py-1.5 text-sm"
              />
            </label>
          </div>
          <div className="mt-3 flex justify-end">
            <button
              type="button"
              onClick={add}
              disabled={pending}
              className="flex items-center gap-2 rounded-md bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
            >
              <Save size={14} />
              {pending ? "Saving…" : "Save cost"}
            </button>
          </div>
        </div>
      ) : null}

      <div className="overflow-hidden rounded-lg border border-zinc-200">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 text-left text-xs uppercase tracking-wide text-zinc-500">
            <tr>
              <th className="px-3 py-2">Category</th>
              <th className="px-3 py-2">Description</th>
              <th className="px-3 py-2">Supplier</th>
              <th className="px-3 py-2">Date</th>
              <th className="px-3 py-2 text-right">Amount</th>
              <th className="px-3 py-2"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {costs.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-3 py-6 text-center text-zinc-500">
                  No costs recorded yet.
                </td>
              </tr>
            ) : (
              costs.map((c) => (
                <tr key={c.id}>
                  <td className="px-3 py-2">
                    <span className="rounded bg-zinc-100 px-2 py-0.5 text-xs font-medium">
                      {COST_LABEL[c.category]}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-zinc-600">
                    {c.description || "—"}
                  </td>
                  <td className="px-3 py-2 text-zinc-600">
                    {c.supplierName || "—"}
                  </td>
                  <td className="px-3 py-2 text-zinc-500 text-xs">
                    {c.incurredAt.toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "2-digit",
                    })}
                  </td>
                  <td className="px-3 py-2 text-right font-mono text-xs">
                    $ {c.amount.toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </td>
                  <td className="px-3 py-2">
                    <button
                      type="button"
                      onClick={() => remove(c.id)}
                      className="rounded p-1 text-zinc-500 hover:bg-red-100 hover:text-red-700"
                      disabled={pending}
                    >
                      <Trash2 size={12} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Metric({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "positive" | "negative" | "neutral";
}) {
  const color =
    tone === "positive"
      ? "text-green-700"
      : tone === "negative"
        ? "text-red-700"
        : "text-zinc-900";
  return (
    <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3">
      <div className="text-xs font-medium uppercase tracking-wide text-zinc-500">
        {label}
      </div>
      <div className={`mt-1 text-xl font-bold ${color}`}>
        ${" "}
        {value.toLocaleString("en-US", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}
      </div>
    </div>
  );
}
