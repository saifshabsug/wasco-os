"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { savePaymentAction } from "@/app/actions";

type ClientOption = { id: string; name: string };
type DocOption = { id: string; docNumber: string; clientId: string };

export function PaymentForm({
  clients,
  docs,
}: {
  clients: ClientOption[];
  docs: DocOption[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [clientId, setClientId] = useState(clients[0]?.id ?? "");
  const [documentId, setDocumentId] = useState("");
  const [amount, setAmount] = useState(0);
  const [currency, setCurrency] = useState("USD");
  const [direction, setDirection] = useState<"in" | "out">("in");
  const [method, setMethod] = useState("bank");
  const [paidAt, setPaidAt] = useState(new Date().toISOString().slice(0, 10));
  const [bankRef, setBankRef] = useState("");
  const [notes, setNotes] = useState("");

  const filteredDocs = docs.filter((d) => !clientId || d.clientId === clientId);

  function submit() {
    if (!amount || !clientId) return;
    startTransition(async () => {
      await savePaymentAction({
        clientId,
        documentId: documentId || undefined,
        amount: Number(amount),
        currency,
        direction,
        method,
        paidAt: new Date(paidAt),
        bankRef: bankRef || undefined,
        notes: notes || undefined,
      });
      setOpen(false);
      setAmount(0);
      setBankRef("");
      setNotes("");
      router.refresh();
    });
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
      >
        <Plus size={16} /> Record payment
      </button>
    );
  }

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold">Record payment</h3>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-xs text-zinc-500 hover:text-zinc-700"
        >
          Cancel
        </button>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <label className="text-xs">
          <span className="mb-1 block font-medium">Direction</span>
          <select
            value={direction}
            onChange={(e) => setDirection(e.target.value as "in" | "out")}
            className="w-full rounded-md border border-zinc-300 px-2 py-1.5 text-sm"
          >
            <option value="in">Incoming (from client)</option>
            <option value="out">Outgoing (to supplier/cost)</option>
          </select>
        </label>
        <label className="text-xs">
          <span className="mb-1 block font-medium">Client</span>
          <select
            value={clientId}
            onChange={(e) => {
              setClientId(e.target.value);
              setDocumentId("");
            }}
            className="w-full rounded-md border border-zinc-300 px-2 py-1.5 text-sm"
          >
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs">
          <span className="mb-1 block font-medium">Document (optional)</span>
          <select
            value={documentId}
            onChange={(e) => setDocumentId(e.target.value)}
            className="w-full rounded-md border border-zinc-300 px-2 py-1.5 text-sm"
          >
            <option value="">— Unassigned —</option>
            {filteredDocs.map((d) => (
              <option key={d.id} value={d.id}>
                {d.docNumber}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs">
          <span className="mb-1 block font-medium">Amount</span>
          <input
            type="number"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            className="w-full rounded-md border border-zinc-300 px-2 py-1.5 text-sm text-right font-mono"
          />
        </label>
        <label className="text-xs">
          <span className="mb-1 block font-medium">Currency</span>
          <input
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="w-full rounded-md border border-zinc-300 px-2 py-1.5 text-sm"
          />
        </label>
        <label className="text-xs">
          <span className="mb-1 block font-medium">Method</span>
          <select
            value={method}
            onChange={(e) => setMethod(e.target.value)}
            className="w-full rounded-md border border-zinc-300 px-2 py-1.5 text-sm"
          >
            <option value="bank">Bank transfer</option>
            <option value="tt">T/T</option>
            <option value="alipay">Alipay</option>
            <option value="wechat">WeChat Pay</option>
            <option value="crypto">Crypto</option>
            <option value="cash">Cash</option>
          </select>
        </label>
        <label className="text-xs">
          <span className="mb-1 block font-medium">Paid at</span>
          <input
            type="date"
            value={paidAt}
            onChange={(e) => setPaidAt(e.target.value)}
            className="w-full rounded-md border border-zinc-300 px-2 py-1.5 text-sm"
          />
        </label>
        <label className="text-xs col-span-2">
          <span className="mb-1 block font-medium">Bank ref / Note</span>
          <input
            value={bankRef}
            onChange={(e) => setBankRef(e.target.value)}
            placeholder="REF-2026-04-01"
            className="w-full rounded-md border border-zinc-300 px-2 py-1.5 text-sm font-mono"
          />
        </label>
        <label className="text-xs col-span-3">
          <span className="mb-1 block font-medium">Notes</span>
          <input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full rounded-md border border-zinc-300 px-2 py-1.5 text-sm"
          />
        </label>
      </div>
      <div className="mt-3 flex justify-end">
        <button
          type="button"
          onClick={submit}
          disabled={pending}
          className="rounded-md bg-red-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
        >
          {pending ? "Saving…" : "Save payment"}
        </button>
      </div>
    </div>
  );
}
