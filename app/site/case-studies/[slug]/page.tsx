import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { getCaseStudyBySlug } from "@/lib/data/case-studies";

export async function generateMetadata(
  props: PageProps<"/site/case-studies/[slug]">
): Promise<Metadata> {
  const { slug } = await props.params;
  const cs = await getCaseStudyBySlug(slug);
  if (!cs) return { title: "Case study not found" };
  return {
    title: `${cs.title} — Wasco Trading`,
    description: cs.subtitle || cs.summary.slice(0, 160),
  };
}

// Very small markdown renderer — headings + paragraphs + lists
function renderMarkdown(md: string) {
  const blocks = md.split(/\n\n+/);
  return blocks.map((block, i) => {
    const trimmed = block.trim();
    if (!trimmed) return null;
    if (trimmed.startsWith("## ")) {
      return (
        <h2 key={i} className="mt-10 text-2xl font-bold">
          {trimmed.slice(3)}
        </h2>
      );
    }
    if (trimmed.startsWith("### ")) {
      return (
        <h3 key={i} className="mt-8 text-lg font-bold">
          {trimmed.slice(4)}
        </h3>
      );
    }
    if (trimmed.startsWith("- ") || /^\d+\./.test(trimmed)) {
      const items = trimmed.split("\n").map((l, j) => {
        const match = l.match(/^(?:-\s+|\d+\.\s+)(.*)$/);
        const text = match ? match[1] : l;
        return (
          <li key={j} className="mb-2">
            {renderInline(text)}
          </li>
        );
      });
      const ordered = /^\d+\./.test(trimmed);
      return ordered ? (
        <ol key={i} className="mt-4 list-decimal space-y-1 pl-6 text-zinc-700">
          {items}
        </ol>
      ) : (
        <ul key={i} className="mt-4 list-disc space-y-1 pl-6 text-zinc-700">
          {items}
        </ul>
      );
    }
    return (
      <p key={i} className="mt-4 leading-relaxed text-zinc-700">
        {renderInline(trimmed)}
      </p>
    );
  });
}

function renderInline(text: string): React.ReactNode {
  // bold **x**
  const parts: React.ReactNode[] = [];
  const re = /\*\*([^*]+)\*\*/g;
  let lastIndex = 0;
  let match;
  let k = 0;
  while ((match = re.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    parts.push(
      <strong key={`b${k++}`} className="font-semibold text-zinc-900">
        {match[1]}
      </strong>
    );
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < text.length) parts.push(text.slice(lastIndex));
  return parts;
}

export default async function CaseStudyDetail(
  props: PageProps<"/site/case-studies/[slug]">
) {
  const { slug } = await props.params;
  const cs = await getCaseStudyBySlug(slug);
  if (!cs || !cs.published) notFound();

  return (
    <div>
      <section className="border-b border-zinc-200 bg-zinc-50">
        <div className="mx-auto max-w-4xl px-6 py-12 md:py-16">
          <Link
            href="/site/case-studies"
            className="text-xs font-semibold uppercase tracking-wider text-red-700 hover:text-red-800"
          >
            ← All case studies
          </Link>
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-medium uppercase tracking-wider text-zinc-500">
            {cs.country ? <span>{cs.country}</span> : null}
            {cs.productCategory ? (
              <>
                <span>·</span>
                <span>{cs.productCategory}</span>
              </>
            ) : null}
            {cs.clientName ? (
              <>
                <span>·</span>
                <span>{cs.clientName}</span>
              </>
            ) : null}
          </div>
          <h1 className="mt-3 text-3xl font-bold md:text-5xl">{cs.title}</h1>
          {cs.subtitle ? (
            <p className="mt-4 text-lg text-zinc-600">{cs.subtitle}</p>
          ) : null}
        </div>
      </section>

      {cs.metrics.length > 0 ? (
        <section className="border-b border-zinc-200 bg-white">
          <div className="mx-auto grid max-w-4xl grid-cols-2 gap-6 px-6 py-10 md:grid-cols-4">
            {cs.metrics.map((m, i) => (
              <div key={i}>
                <div
                  className={`text-2xl font-bold md:text-3xl ${m.emphasis ? "text-red-700" : "text-zinc-900"}`}
                >
                  {m.value}
                </div>
                <div className="mt-1 text-xs uppercase tracking-wider text-zinc-500">
                  {m.label}
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <section className="mx-auto max-w-4xl px-6 py-12 md:py-16">
        <div className="mb-8 rounded-xl bg-zinc-50 p-6 text-zinc-700">
          <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Summary
          </div>
          <p className="leading-relaxed">{cs.summary}</p>
        </div>
        <div className="prose prose-zinc max-w-none">
          {renderMarkdown(cs.fullContent)}
        </div>

        {cs.tags.length > 0 ? (
          <div className="mt-12 flex flex-wrap gap-2 border-t border-zinc-200 pt-6">
            {cs.tags.map((t) => (
              <span
                key={t}
                className="rounded bg-zinc-100 px-3 py-1 text-xs text-zinc-600"
              >
                {t}
              </span>
            ))}
          </div>
        ) : null}

        <div className="mt-12 rounded-xl bg-zinc-900 p-8 text-center text-white">
          <h3 className="text-xl font-bold">
            Working on something similar?
          </h3>
          <p className="mt-2 text-sm text-zinc-300">
            Tell us what you&apos;re planning. We&apos;ll come back with a
            feasibility note within 5 business days.
          </p>
          <Link
            href="/site/quote-request"
            className="mt-6 inline-flex items-center gap-2 rounded-md bg-red-600 px-5 py-2.5 text-sm font-semibold hover:bg-red-700"
          >
            Request a quote <ArrowRight size={14} />
          </Link>
        </div>
      </section>
    </div>
  );
}
