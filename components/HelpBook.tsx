"use client";

import { useState, useMemo } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Search, BookOpen, ChevronUp } from "lucide-react";

type Section = { id: string; title: string; level: number };

export function HelpBook({
  content,
  sections,
}: {
  content: string;
  sections: Section[];
}) {
  const [query, setQuery] = useState("");

  const filteredSections = useMemo(() => {
    if (!query.trim()) return sections;
    const q = query.toLowerCase();
    return sections.filter((s) => s.title.toLowerCase().includes(q));
  }, [sections, query]);

  function scrollTo(id: string) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div
      dir="rtl"
      className="grid grid-cols-1 xl:grid-cols-[280px_minmax(0,1fr)] gap-6 px-8 py-6"
    >
      {/* TOC sidebar */}
      <aside className="xl:sticky xl:top-4 xl:self-start">
        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-zinc-700">
            <BookOpen size={16} className="text-red-600" />
            الفهرس
          </div>
          <div className="mb-3 relative">
            <Search
              size={14}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400"
            />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث..."
              className="w-full rounded-md border border-zinc-300 bg-zinc-50 px-3 py-2 pr-8 text-sm"
            />
          </div>
          <nav className="max-h-[70vh] space-y-0.5 overflow-y-auto text-sm">
            {filteredSections.length === 0 ? (
              <div className="py-4 text-center text-xs text-zinc-400">
                لا توجد نتائج.
              </div>
            ) : (
              filteredSections.map((s) => (
                <button
                  key={s.id}
                  onClick={() => scrollTo(s.id)}
                  className={`block w-full rounded-md px-3 py-1.5 text-right transition-colors hover:bg-red-50 hover:text-red-700 ${
                    s.level === 2
                      ? "font-semibold text-zinc-800"
                      : "text-zinc-600 pr-6 text-xs"
                  }`}
                >
                  {s.title}
                </button>
              ))
            )}
          </nav>
        </div>
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-700 hover:bg-zinc-50"
        >
          <ChevronUp size={14} />
          للأعلى
        </button>
      </aside>

      {/* Content */}
      <article className="prose prose-zinc max-w-none rounded-xl border border-zinc-200 bg-white p-8 shadow-sm">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            h1: ({ children }) => (
              <h1 className="mt-0 mb-6 text-3xl font-bold text-zinc-900">
                {children}
              </h1>
            ),
            h2: ({ children }) => {
              const text = flattenChildren(children);
              const cleanText = text.replace(/^[\d.]+\s*/, "").trim();
              const id = slugify(cleanText);
              return (
                <h2
                  id={id}
                  className="mt-10 mb-4 scroll-mt-20 border-b border-zinc-200 pb-2 text-2xl font-bold text-zinc-900"
                >
                  {children}
                </h2>
              );
            },
            h3: ({ children }) => {
              const text = flattenChildren(children);
              const id = slugify(text);
              return (
                <h3
                  id={id}
                  className="mt-6 mb-3 scroll-mt-20 text-lg font-bold text-zinc-800"
                >
                  {children}
                </h3>
              );
            },
            code: ({ children, className }) => {
              const isInline = !className;
              if (isInline) {
                return (
                  <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-sm font-mono text-red-700">
                    {children}
                  </code>
                );
              }
              return (
                <code
                  dir="ltr"
                  className="block text-left font-mono text-xs"
                >
                  {children}
                </code>
              );
            },
            pre: ({ children }) => (
              <pre
                dir="ltr"
                className="my-4 overflow-x-auto rounded-lg border border-zinc-200 bg-zinc-900 p-4 text-left text-xs text-zinc-100"
              >
                {children}
              </pre>
            ),
            a: ({ href, children }) => (
              <a
                href={href}
                className="text-red-700 underline hover:text-red-800"
              >
                {children}
              </a>
            ),
            ul: ({ children }) => (
              <ul className="my-4 list-disc space-y-1 pr-6 text-zinc-700">
                {children}
              </ul>
            ),
            ol: ({ children }) => (
              <ol className="my-4 list-decimal space-y-1 pr-6 text-zinc-700">
                {children}
              </ol>
            ),
            p: ({ children }) => (
              <p className="my-3 leading-relaxed text-zinc-700">{children}</p>
            ),
            blockquote: ({ children }) => (
              <blockquote className="my-4 border-r-4 border-red-400 bg-red-50 p-4 pr-6 text-sm text-zinc-800">
                {children}
              </blockquote>
            ),
            table: ({ children }) => (
              <div className="my-4 overflow-x-auto rounded-lg border border-zinc-200">
                <table className="w-full text-sm">{children}</table>
              </div>
            ),
            th: ({ children }) => (
              <th className="border-b border-zinc-200 bg-zinc-50 px-3 py-2 text-right font-semibold text-zinc-700">
                {children}
              </th>
            ),
            td: ({ children }) => (
              <td className="border-b border-zinc-100 px-3 py-2 text-zinc-700">
                {children}
              </td>
            ),
            strong: ({ children }) => (
              <strong className="font-bold text-zinc-900">{children}</strong>
            ),
          }}
        >
          {content}
        </ReactMarkdown>
      </article>
    </div>
  );
}

function flattenChildren(children: React.ReactNode): string {
  if (typeof children === "string") return children;
  if (typeof children === "number") return String(children);
  if (Array.isArray(children)) return children.map(flattenChildren).join("");
  if (children && typeof children === "object" && "props" in children) {
    return flattenChildren(
      (children as { props: { children: React.ReactNode } }).props.children
    );
  }
  return "";
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\s\u0600-\u06FF]+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}
