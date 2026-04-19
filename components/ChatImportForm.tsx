"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Save, Upload, Loader2 } from "lucide-react";
import { saveChatArchiveAction } from "@/app/actions";

type SupplierOption = { id: string; name: string };

export function ChatImportForm({ suppliers }: { suppliers: SupplierOption[] }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [source, setSource] = useState("wechat");
  const [supplierId, setSupplierId] = useState("");
  const [rawContent, setRawContent] = useState("");
  const [pending, startTransition] = useTransition();

  async function loadFile(file: File | null) {
    if (!file) return;
    const text = await file.text();
    setRawContent(text);
    if (!title) setTitle(file.name.replace(/\.[^.]+$/, ""));
  }

  function submit() {
    if (!rawContent.trim() || !title.trim()) return;
    startTransition(async () => {
      const { id } = await saveChatArchiveAction({
        title,
        source,
        supplierId: supplierId || undefined,
        rawContent,
      });
      router.push(`/chats/${id}`);
      router.refresh();
    });
  }

  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
      <h2 className="mb-3 text-lg font-semibold">Import chat archive</h2>
      <div className="grid grid-cols-2 gap-3">
        <label className="text-sm">
          <span className="mb-1 block font-medium">Title</span>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Guangzhou Valve Co — AAC cutting wire"
            className="w-full rounded-md border border-zinc-300 px-3 py-2"
          />
        </label>
        <label className="text-sm">
          <span className="mb-1 block font-medium">Source</span>
          <select
            value={source}
            onChange={(e) => setSource(e.target.value)}
            className="w-full rounded-md border border-zinc-300 px-3 py-2"
          >
            <option value="wechat">WeChat</option>
            <option value="whatsapp">WhatsApp</option>
            <option value="email">Email</option>
            <option value="other">Other</option>
          </select>
        </label>
        <label className="col-span-2 text-sm">
          <span className="mb-1 block font-medium">Supplier (optional)</span>
          <select
            value={supplierId}
            onChange={(e) => setSupplierId(e.target.value)}
            className="w-full rounded-md border border-zinc-300 px-3 py-2"
          >
            <option value="">— Not linked —</option>
            {suppliers.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
        <div className="col-span-2 flex items-center gap-3">
          <label className="flex cursor-pointer items-center gap-2 rounded border border-zinc-300 px-3 py-1.5 text-sm hover:bg-zinc-50">
            <Upload size={14} /> Load from .txt
            <input
              type="file"
              accept=".txt,.md,text/plain"
              className="hidden"
              onChange={(e) => loadFile(e.target.files?.[0] ?? null)}
            />
          </label>
          <span className="text-xs text-zinc-500">
            Or paste below. WeChat Export → long-press chat → Save Chat Log → .txt works well.
          </span>
        </div>
        <label className="col-span-2 text-sm">
          <span className="mb-1 block font-medium">Raw chat content</span>
          <textarea
            value={rawContent}
            onChange={(e) => setRawContent(e.target.value)}
            rows={8}
            placeholder="Paste the full chat log here..."
            className="w-full rounded-md border border-zinc-300 px-3 py-2 font-mono text-xs"
          />
        </label>
      </div>
      <div className="mt-3 flex justify-end">
        <button
          type="button"
          onClick={submit}
          disabled={pending || !rawContent.trim() || !title.trim()}
          className="flex items-center gap-2 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
        >
          {pending ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
          Save archive
        </button>
      </div>
    </section>
  );
}
