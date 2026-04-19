import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { listCaseStudies } from "@/lib/data/case-studies";

export const metadata: Metadata = {
  title: "Case Studies — Wasco Trading",
  description:
    "Real deployments of AAC production lines and industrial machinery to Gulf manufacturers. Specs, modifications, and measurable results.",
};

export default async function CaseStudiesIndex() {
  const studies = await listCaseStudies({
    publishedOnly: true,
    language: "en",
  });

  return (
    <div>
      <section className="border-b border-zinc-200 bg-zinc-50">
        <div className="mx-auto max-w-7xl px-6 py-16">
          <div className="max-w-3xl">
            <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-red-700">
              Evidence
            </div>
            <h1 className="text-4xl font-bold md:text-5xl">Case studies</h1>
            <p className="mt-4 text-lg text-zinc-600">
              Specific deployments, specific numbers. Published with permission.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16">
        {studies.length === 0 ? (
          <div className="rounded-lg bg-zinc-50 p-12 text-center text-zinc-500">
            Case studies are being prepared. Check back soon.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {studies.map((cs) => (
              <Link
                key={cs.id}
                href={`/site/case-studies/${cs.slug}`}
                className="group flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white transition-shadow hover:shadow-md"
              >
                <div className="p-7">
                  <div className="mb-3 flex flex-wrap items-center gap-2 text-xs font-medium uppercase tracking-wider text-zinc-500">
                    {cs.country ? <span>{cs.country}</span> : null}
                    {cs.productCategory ? (
                      <>
                        <span>·</span>
                        <span>{cs.productCategory}</span>
                      </>
                    ) : null}
                  </div>
                  <h2 className="mb-2 text-xl font-bold group-hover:text-red-700">
                    {cs.title}
                  </h2>
                  {cs.subtitle ? (
                    <p className="mb-4 text-sm text-zinc-600">{cs.subtitle}</p>
                  ) : null}
                  <p className="mb-5 text-sm text-zinc-700 line-clamp-3">
                    {cs.summary}
                  </p>
                  {cs.metrics.length > 0 ? (
                    <div className="mb-5 grid grid-cols-2 gap-2 border-t border-zinc-100 pt-4">
                      {cs.metrics.slice(0, 4).map((m, i) => (
                        <div
                          key={i}
                          className={`rounded-md p-2 text-xs ${m.emphasis ? "bg-red-50 text-red-700" : "bg-zinc-50 text-zinc-700"}`}
                        >
                          <div className="font-semibold">{m.value}</div>
                          <div className="text-[10px] uppercase tracking-wider opacity-80">
                            {m.label}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : null}
                  <div className="flex items-center gap-1 text-sm font-semibold text-red-700">
                    Read full case <ArrowRight size={14} />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
