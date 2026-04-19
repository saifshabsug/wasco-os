"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save, Sparkles, Copy, CheckCheck } from "lucide-react";
import {
  draftLinkedInPostAction,
  savePostAction,
} from "@/app/actions";
import type { LinkedInPost } from "@/lib/ai/content";

type CaseStudyOption = { id: string; title: string };

export function PostDrafter({
  caseStudies,
  aiEnabled,
}: {
  caseStudies: CaseStudyOption[];
  aiEnabled: boolean;
}) {
  const router = useRouter();
  const [angle, setAngle] = useState("");
  const [caseStudyId, setCaseStudyId] = useState("");
  const [language, setLanguage] = useState("English");
  const [draft, setDraft] = useState<LinkedInPost | null>(null);
  const [editableBody, setEditableBody] = useState("");
  const [pending, startTransition] = useTransition();
  const [saving, startSaving] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  function run() {
    if (!angle.trim()) return;
    setError(null);
    startTransition(async () => {
      try {
        const result = await draftLinkedInPostAction({
          angle,
          caseStudyId: caseStudyId || undefined,
          language,
        });
        setDraft(result);
        setEditableBody(buildFull(result));
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      }
    });
  }

  function save(status: "draft" | "approved") {
    if (!editableBody.trim()) return;
    startSaving(async () => {
      await savePostAction({
        platform: "linkedin",
        content: editableBody,
        subject: draft?.hookLine,
        status,
        generatedByAi: true,
        relatedCaseStudyId: caseStudyId || undefined,
        tags: draft?.suggestedHashtags ?? [],
      });
      router.refresh();
    });
  }

  function copy() {
    navigator.clipboard.writeText(editableBody);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold">
          <Sparkles size={18} className="text-red-600" /> Draft a LinkedIn post
        </h2>
        <div className="grid grid-cols-2 gap-3">
          <label className="col-span-2 text-sm">
            <span className="mb-1 block font-medium">Post angle / topic</span>
            <textarea
              value={angle}
              onChange={(e) => setAngle(e.target.value)}
              rows={3}
              placeholder="e.g. Why Chinese AAC autoclaves derate in Gulf summers (with a fix)"
              className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
            />
          </label>
          <label className="text-sm">
            <span className="mb-1 block font-medium">Base case study (optional)</span>
            <select
              value={caseStudyId}
              onChange={(e) => setCaseStudyId(e.target.value)}
              className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
            >
              <option value="">— none —</option>
              {caseStudies.map((cs) => (
                <option key={cs.id} value={cs.id}>
                  {cs.title}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            <span className="mb-1 block font-medium">Language</span>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
            >
              <option>English</option>
              <option>Arabic</option>
              <option>English (with Arabic tagline)</option>
            </select>
          </label>
        </div>
        <div className="mt-4 flex items-center justify-between">
          <p className="text-xs text-zinc-500">
            Claude uses the case study summary as source material, with Waseco&apos;s voice.
          </p>
          <button
            type="button"
            onClick={run}
            disabled={pending || !aiEnabled || !angle.trim()}
            className="flex items-center gap-2 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
          >
            {pending ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Sparkles size={14} />
            )}
            Draft post
          </button>
        </div>
        {error ? (
          <div className="mt-3 rounded-md bg-red-50 p-3 text-sm text-red-800">
            {error}
          </div>
        ) : null}
      </section>

      {draft ? (
        <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Draft</h2>
            <div className="flex items-center gap-2">
              <span className="text-xs text-zinc-500">
                {editableBody.length} chars
              </span>
              <button
                type="button"
                onClick={copy}
                className="flex items-center gap-1 rounded border border-zinc-300 px-2 py-1 text-xs hover:bg-zinc-50"
              >
                {copied ? (
                  <>
                    <CheckCheck size={12} className="text-green-600" /> Copied
                  </>
                ) : (
                  <>
                    <Copy size={12} /> Copy
                  </>
                )}
              </button>
            </div>
          </div>
          <textarea
            value={editableBody}
            onChange={(e) => setEditableBody(e.target.value)}
            rows={18}
            className="w-full rounded-md border border-zinc-300 px-3 py-3 font-mono text-sm leading-relaxed"
          />
          {draft.suggestedHashtags.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {draft.suggestedHashtags.map((tag) => (
                <span
                  key={tag}
                  className="rounded bg-blue-50 px-2 py-0.5 text-xs text-blue-700"
                >
                  #{tag.replace(/^#/, "")}
                </span>
              ))}
            </div>
          ) : null}
          <div className="mt-4 flex items-center gap-2">
            <button
              type="button"
              onClick={() => save("draft")}
              disabled={saving}
              className="flex items-center gap-2 rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium hover:bg-zinc-50 disabled:opacity-60"
            >
              <Save size={14} /> Save as draft
            </button>
            <button
              type="button"
              onClick={() => save("approved")}
              disabled={saving}
              className="flex items-center gap-2 rounded-md bg-red-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
            >
              <Save size={14} /> Save as approved
            </button>
          </div>
        </section>
      ) : null}
    </div>
  );
}

function buildFull(draft: LinkedInPost): string {
  return [
    draft.hookLine,
    "",
    draft.body,
    "",
    draft.callToAction,
    draft.suggestedHashtags.length
      ? "\n" + draft.suggestedHashtags.map((h) => "#" + h.replace(/^#/, "")).join(" ")
      : "",
  ]
    .join("\n")
    .trim();
}
