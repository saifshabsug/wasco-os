"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Camera,
  Loader2,
  Save,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import {
  extractBankTransactionsAction,
  savePaymentAction,
} from "@/app/actions";
import type { ExtractedTransaction } from "@/lib/ai/bank-ocr";

type ClientOption = { id: string; name: string };
type DocOption = { id: string; docNumber: string; clientId: string };

type DraftRow = ExtractedTransaction & {
  uid: string;
  clientId: string;
  documentId: string;
  method: string;
  include: boolean;
  saved: boolean;
};

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

async function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function BankOcrImporter({
  clients,
  docs,
  aiEnabled,
}: {
  clients: ClientOption[];
  docs: DocOption[];
  aiEnabled: boolean;
}) {
  const router = useRouter();
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<DraftRow[]>([]);
  const [confidence, setConfidence] = useState<string>("");
  const [notes, setNotes] = useState<string>("");
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [savingIds, setSavingIds] = useState<Set<string>>(new Set());

  async function onUpload(file: File | null) {
    if (!file) return;
    setError(null);
    const dataUrl = await fileToDataUrl(file);
    setImagePreview(dataUrl);
    const base64 = dataUrl.split(",")[1];
    const mediaType = (file.type as "image/jpeg" | "image/png" | "image/webp") ||
      "image/jpeg";
    startTransition(async () => {
      try {
        const result = await extractBankTransactionsAction({
          base64,
          mediaType,
        });
        setConfidence(result.confidence);
        setNotes(result.notes);
        setDrafts(
          result.transactions.map((t) => ({
            ...t,
            uid: uid(),
            clientId: clients[0]?.id ?? "",
            documentId: "",
            method: "bank",
            include: true,
            saved: false,
          }))
        );
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      }
    });
  }

  function update(uidValue: string, patch: Partial<DraftRow>) {
    setDrafts((prev) =>
      prev.map((d) => (d.uid === uidValue ? { ...d, ...patch } : d))
    );
  }

  async function saveOne(row: DraftRow) {
    if (!row.clientId || !row.amount) return;
    setSavingIds((p) => new Set(p).add(row.uid));
    try {
      await savePaymentAction({
        clientId: row.clientId,
        documentId: row.documentId || undefined,
        amount: Number(row.amount),
        currency: row.currency || "USD",
        direction: row.direction,
        method: row.method,
        paidAt: new Date(row.date),
        bankRef: row.reference || undefined,
        notes: row.description || row.rawText || undefined,
      });
      update(row.uid, { saved: true });
      router.refresh();
    } finally {
      setSavingIds((p) => {
        const next = new Set(p);
        next.delete(row.uid);
        return next;
      });
    }
  }

  async function saveAll() {
    for (const row of drafts.filter((d) => d.include && !d.saved)) {
      await saveOne(row);
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
        <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">
          <Camera size={18} className="text-red-600" /> Upload bank statement
          photo
        </h2>
        <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-zinc-300 bg-zinc-50 py-8 text-sm text-zinc-600 hover:bg-white">
          <Upload size={18} />
          Click to upload an image (JPG / PNG / WebP)
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => onUpload(e.target.files?.[0] ?? null)}
            disabled={pending || !aiEnabled}
          />
        </label>
        {!aiEnabled ? (
          <div className="mt-2 rounded-md bg-amber-50 p-3 text-xs text-amber-800">
            AI features disabled: set <code>ANTHROPIC_API_KEY</code> in{" "}
            <code>app/.env</code> to enable OCR.
          </div>
        ) : null}

        {pending ? (
          <div className="mt-3 flex items-center gap-2 text-sm text-zinc-500">
            <Loader2 size={14} className="animate-spin" />
            Reading statement with Claude vision...
          </div>
        ) : null}

        {imagePreview ? (
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imagePreview}
              alt="statement preview"
              className="max-h-80 rounded border border-zinc-200 object-contain"
            />
            <div className="text-xs text-zinc-600">
              <div className="mb-1 font-semibold uppercase tracking-wide text-zinc-500">
                Extraction notes
              </div>
              <div className="mb-2 inline-flex rounded bg-zinc-100 px-2 py-0.5 font-semibold uppercase tracking-wide">
                Confidence: {confidence || "—"}
              </div>
              <p className="whitespace-pre-wrap">{notes}</p>
            </div>
          </div>
        ) : null}

        {error ? (
          <div className="mt-3 rounded-md bg-red-50 p-3 text-sm text-red-800">
            {error}
          </div>
        ) : null}
      </section>

      {drafts.length > 0 ? (
        <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">
              Extracted transactions ({drafts.length})
            </h2>
            <button
              type="button"
              onClick={saveAll}
              className="flex items-center gap-2 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
            >
              <Sparkles size={14} /> Save all included
            </button>
          </div>
          <div className="overflow-hidden rounded-lg border border-zinc-200">
            <table className="w-full text-xs">
              <thead className="bg-zinc-50 text-left uppercase tracking-wide text-zinc-500">
                <tr>
                  <th className="px-2 py-2"></th>
                  <th className="px-2 py-2">Date</th>
                  <th className="px-2 py-2">Direction</th>
                  <th className="px-2 py-2">Amount</th>
                  <th className="px-2 py-2">Counterparty</th>
                  <th className="px-2 py-2">Client</th>
                  <th className="px-2 py-2">Document</th>
                  <th className="px-2 py-2">Method</th>
                  <th className="px-2 py-2"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {drafts.map((row) => {
                  const filteredDocs = docs.filter(
                    (d) => !row.clientId || d.clientId === row.clientId
                  );
                  const saving = savingIds.has(row.uid);
                  return (
                    <tr
                      key={row.uid}
                      className={row.saved ? "bg-green-50" : ""}
                    >
                      <td className="px-2 py-2">
                        <input
                          type="checkbox"
                          checked={row.include}
                          onChange={(e) =>
                            update(row.uid, { include: e.target.checked })
                          }
                        />
                      </td>
                      <td className="px-2 py-2">
                        <input
                          type="date"
                          value={row.date}
                          onChange={(e) =>
                            update(row.uid, { date: e.target.value })
                          }
                          className="rounded border border-zinc-300 px-1 py-0.5"
                        />
                      </td>
                      <td className="px-2 py-2">
                        <select
                          value={row.direction}
                          onChange={(e) =>
                            update(row.uid, {
                              direction: e.target.value as "in" | "out",
                            })
                          }
                          className="rounded border border-zinc-300 px-1 py-0.5"
                        >
                          <option value="in">IN</option>
                          <option value="out">OUT</option>
                        </select>
                      </td>
                      <td className="px-2 py-2">
                        <input
                          type="number"
                          step="0.01"
                          value={row.amount}
                          onChange={(e) =>
                            update(row.uid, {
                              amount: Number(e.target.value),
                            })
                          }
                          className="w-24 rounded border border-zinc-300 px-1 py-0.5 text-right font-mono"
                        />
                      </td>
                      <td className="px-2 py-2 text-zinc-600">
                        {row.counterparty || row.description || "—"}
                      </td>
                      <td className="px-2 py-2">
                        <select
                          value={row.clientId}
                          onChange={(e) =>
                            update(row.uid, {
                              clientId: e.target.value,
                              documentId: "",
                            })
                          }
                          className="rounded border border-zinc-300 px-1 py-0.5"
                        >
                          {clients.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-2 py-2">
                        <select
                          value={row.documentId}
                          onChange={(e) =>
                            update(row.uid, { documentId: e.target.value })
                          }
                          className="rounded border border-zinc-300 px-1 py-0.5"
                        >
                          <option value="">—</option>
                          {filteredDocs.map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.docNumber}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-2 py-2">
                        <select
                          value={row.method}
                          onChange={(e) =>
                            update(row.uid, { method: e.target.value })
                          }
                          className="rounded border border-zinc-300 px-1 py-0.5"
                        >
                          <option value="bank">Bank</option>
                          <option value="tt">T/T</option>
                          <option value="alipay">Alipay</option>
                          <option value="wechat">WeChat Pay</option>
                          <option value="cash">Cash</option>
                        </select>
                      </td>
                      <td className="px-2 py-2 text-right">
                        {row.saved ? (
                          <span className="text-xs font-semibold text-green-700">
                            ✓ saved
                          </span>
                        ) : (
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => saveOne(row)}
                              disabled={saving}
                              className="rounded bg-red-600 px-2 py-1 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-60"
                            >
                              {saving ? <Loader2 size={12} className="animate-spin" /> : <Save size={12} />}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setDrafts((p) =>
                                  p.filter((d) => d.uid !== row.uid)
                                )
                              }
                              className="rounded p-1 text-zinc-500 hover:bg-red-50"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </div>
  );
}
