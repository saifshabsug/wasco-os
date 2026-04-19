"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Save, Trash2 } from "lucide-react";
import {
  deleteCaseStudyAction,
  saveCaseStudyAction,
} from "@/app/actions";
import type { CaseStudyRecord, Metric } from "@/lib/data/case-studies";

function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 80);
}

export function CaseStudyForm({ initial }: { initial?: CaseStudyRecord }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [title, setTitle] = useState(initial?.title ?? "");
  const [subtitle, setSubtitle] = useState(initial?.subtitle ?? "");
  const [summary, setSummary] = useState(initial?.summary ?? "");
  const [fullContent, setFullContent] = useState(initial?.fullContent ?? "");
  const [clientName, setClientName] = useState(initial?.clientName ?? "");
  const [country, setCountry] = useState(initial?.country ?? "");
  const [productCategory, setProductCategory] = useState(
    initial?.productCategory ?? ""
  );
  const [tags, setTags] = useState(initial?.tags?.join(", ") ?? "");
  const [metrics, setMetrics] = useState<Metric[]>(
    initial?.metrics ?? [{ label: "", value: "", emphasis: false }]
  );
  const [published, setPublished] = useState(initial?.published ?? false);
  const [language, setLanguage] = useState(initial?.language ?? "en");

  function updateMetric(i: number, patch: Partial<Metric>) {
    setMetrics((prev) =>
      prev.map((m, idx) => (idx === i ? { ...m, ...patch } : m))
    );
  }

  function save() {
    if (!title.trim() || !slug.trim() || !summary.trim() || !fullContent.trim()) {
      alert("Title, slug, summary, and full content are required.");
      return;
    }
    startTransition(async () => {
      const { id } = await saveCaseStudyAction({
        id: initial?.id,
        slug: slugify(slug),
        title,
        subtitle: subtitle || undefined,
        summary,
        fullContent,
        clientName: clientName || undefined,
        country: country || undefined,
        productCategory: productCategory || undefined,
        metrics: metrics.filter((m) => m.label && m.value),
        tags: tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        published,
        language,
      });
      router.push(`/marketing/case-studies/${id}`);
      router.refresh();
    });
  }

  function remove() {
    if (!initial) return;
    if (!confirm(`Delete "${initial.title}"?`)) return;
    startTransition(async () => {
      await deleteCaseStudyAction(initial.id);
      router.push("/marketing/case-studies");
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold">Basics</h2>
        <div className="grid grid-cols-2 gap-3">
          <label className="col-span-2 text-sm">
            <span className="mb-1 block font-medium">Title</span>
            <input
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (!initial) setSlug(slugify(e.target.value));
              }}
              className="w-full rounded-md border border-zinc-300 px-3 py-2"
            />
          </label>
          <label className="col-span-2 text-sm">
            <span className="mb-1 block font-medium">
              URL slug
            </span>
            <input
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="w-full rounded-md border border-zinc-300 px-3 py-2 font-mono text-xs"
            />
            <span className="mt-1 block text-xs text-zinc-500">
              Public URL: /site/case-studies/{slug || "..."}
            </span>
          </label>
          <label className="col-span-2 text-sm">
            <span className="mb-1 block font-medium">Subtitle</span>
            <input
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="w-full rounded-md border border-zinc-300 px-3 py-2"
            />
          </label>
          <label className="text-sm">
            <span className="mb-1 block font-medium">Client name (optional)</span>
            <input
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="Anonymize if needed"
              className="w-full rounded-md border border-zinc-300 px-3 py-2"
            />
          </label>
          <label className="text-sm">
            <span className="mb-1 block font-medium">Country</span>
            <input
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full rounded-md border border-zinc-300 px-3 py-2"
            />
          </label>
          <label className="text-sm">
            <span className="mb-1 block font-medium">Product category</span>
            <input
              value={productCategory}
              onChange={(e) => setProductCategory(e.target.value)}
              placeholder="AAC production line"
              className="w-full rounded-md border border-zinc-300 px-3 py-2"
            />
          </label>
          <label className="text-sm">
            <span className="mb-1 block font-medium">Language</span>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full rounded-md border border-zinc-300 px-3 py-2"
            >
              <option value="en">English</option>
              <option value="ar">Arabic</option>
            </select>
          </label>
          <label className="col-span-2 text-sm">
            <span className="mb-1 block font-medium">
              Tags (comma-separated)
            </span>
            <input
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="AAC, Gulf, Kuwait"
              className="w-full rounded-md border border-zinc-300 px-3 py-2"
            />
          </label>
        </div>
      </section>

      <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-lg font-semibold">Summary (shown on cards)</h2>
        <textarea
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          rows={4}
          className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
        />
      </section>

      <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-lg font-semibold">Full content (markdown)</h2>
        <textarea
          value={fullContent}
          onChange={(e) => setFullContent(e.target.value)}
          rows={16}
          className="w-full rounded-md border border-zinc-300 px-3 py-2 font-mono text-xs"
        />
        <p className="mt-2 text-xs text-zinc-500">
          Supports ## headings, - bullet lists, 1. numbered lists, and **bold** text.
        </p>
      </section>

      <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Key metrics</h2>
          <button
            type="button"
            onClick={() =>
              setMetrics((p) => [...p, { label: "", value: "", emphasis: false }])
            }
            className="flex items-center gap-1 rounded-md border border-zinc-300 px-3 py-1.5 text-sm hover:bg-zinc-50"
          >
            <Plus size={14} /> Add metric
          </button>
        </div>
        <div className="space-y-2">
          {metrics.map((m, i) => (
            <div key={i} className="grid grid-cols-6 items-end gap-2">
              <label className="col-span-3 text-xs">
                <span className="mb-1 block font-medium">Label</span>
                <input
                  value={m.label}
                  onChange={(e) => updateMetric(i, { label: e.target.value })}
                  placeholder="Annual output gain"
                  className="w-full rounded border border-zinc-300 px-2 py-1.5 text-sm"
                />
              </label>
              <label className="col-span-2 text-xs">
                <span className="mb-1 block font-medium">Value</span>
                <input
                  value={m.value}
                  onChange={(e) => updateMetric(i, { value: e.target.value })}
                  placeholder="+22%"
                  className="w-full rounded border border-zinc-300 px-2 py-1.5 text-sm"
                />
              </label>
              <label className="col-span-1 flex items-center gap-1 text-xs">
                <input
                  type="checkbox"
                  checked={m.emphasis || false}
                  onChange={(e) =>
                    updateMetric(i, { emphasis: e.target.checked })
                  }
                />
                Highlight
              </label>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={published}
            onChange={(e) => setPublished(e.target.checked)}
          />
          <span className="font-medium">Published</span>
          <span className="text-xs text-zinc-500">
            (unchecked = draft, not visible on public site)
          </span>
        </label>
      </section>

      <div className="sticky bottom-4 z-10 flex items-center gap-3 rounded-xl border border-zinc-200 bg-white p-4 shadow-lg">
        <button
          type="button"
          onClick={save}
          disabled={pending}
          className="flex items-center gap-2 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
        >
          <Save size={14} />
          {pending ? "Saving…" : initial ? "Update" : "Create case study"}
        </button>
        {initial ? (
          <>
            <a
              href={`/site/case-studies/${initial.slug}`}
              target="_blank"
              rel="noreferrer"
              className="text-sm font-medium text-red-700 underline"
            >
              View public page →
            </a>
            <div className="flex-1" />
            <button
              type="button"
              onClick={remove}
              disabled={pending}
              className="flex items-center gap-2 rounded-md border border-red-200 bg-white px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
            >
              <Trash2 size={14} /> Delete
            </button>
          </>
        ) : null}
      </div>
    </div>
  );
}
