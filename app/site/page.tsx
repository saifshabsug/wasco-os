import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, CheckCircle2, Factory, Shield, Truck } from "lucide-react";
import { listCaseStudies } from "@/lib/data/case-studies";

export const metadata: Metadata = {
  title:
    "Wasco Trading — Custom AAC Production Lines, Sourced from China, Engineered for the Gulf",
  description:
    "We supply AAC block production lines and industrial machinery tailored to Gulf operating conditions. Electrical and cooling systems re-engineered for 45°C ambient. Independent sourcing, quality control, and in-country commissioning.",
  keywords: [
    "AAC production line",
    "AAC machinery",
    "autoclaved aerated concrete",
    "Gulf AAC",
    "China sourcing",
    "Kuwait AAC factory",
    "Saudi AAC",
  ],
};

export default async function SiteHomePage() {
  const caseStudies = await listCaseStudies({
    publishedOnly: true,
    language: "en",
  });
  const featured = caseStudies.slice(0, 3);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-zinc-900 via-zinc-800 to-red-900 text-white">
        <div className="mx-auto max-w-7xl px-6 py-20 md:py-28">
          <div className="max-w-3xl">
            <div className="mb-4 inline-flex items-center rounded-full border border-white/20 bg-white/5 px-3 py-1 text-xs font-medium uppercase tracking-wider text-white/80">
              Industrial sourcing · China → Gulf
            </div>
            <h1 className="text-4xl font-bold leading-tight md:text-6xl">
              AAC lines that actually run at{" "}
              <span className="text-red-400">45°C</span>.
            </h1>
            <p className="mt-6 text-lg text-zinc-200 md:text-xl">
              Custom AAC production lines and industrial machinery sourced from
              China and re-engineered for Gulf operating conditions. No thermal
              trips in August. No hidden derating. No drama at the port.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/site/quote-request"
                className="flex items-center gap-2 rounded-md bg-red-600 px-6 py-3 text-sm font-semibold text-white hover:bg-red-700"
              >
                Request a quote
                <ArrowRight size={16} />
              </Link>
              <Link
                href="/site/case-studies"
                className="flex items-center gap-2 rounded-md border border-white/30 bg-white/5 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10"
              >
                See case studies
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats strip */}
      <section className="border-b border-zinc-200 bg-zinc-50">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-6 py-10 md:grid-cols-4">
          <Stat value="~1,000" label="Chinese suppliers vetted" />
          <Stat value="8 years" label="AAC sourcing focus" />
          <Stat value="45°C" label="Ambient-rated delivery" />
          <Stat value="22%" label="Typical output gain, Gulf-adapted" />
        </div>
      </section>

      {/* Value props */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="mb-12 max-w-2xl">
          <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-red-700">
            Why Wasco
          </div>
          <h2 className="text-3xl font-bold md:text-4xl">
            Re-engineered, not re-sold.
          </h2>
          <p className="mt-4 text-base text-zinc-600">
            Most sourcing companies forward the supplier&apos;s catalog spec to the
            buyer verbatim. That works fine for standard Chinese conditions.
            Gulf operation is not that. We re-engineer the electrical, cooling,
            and hydraulic systems <strong>before</strong> shipping — not after
            the first thermal trip.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <ValueCard
            icon={<Factory size={22} />}
            title="Gulf-adapted engineering"
            body="IP55 electrical cabinets. Over-specced VFDs. Chilled-water post-cycle loops. Set up for 45°C ambient from day one."
          />
          <ValueCard
            icon={<Shield size={22} />}
            title="Supplier verification"
            body="Every factory we work with is inspected in person — factory photos, registration documents, and live video calls before any payment leaves."
          />
          <ValueCard
            icon={<Truck size={22} />}
            title="Door-to-port logistics"
            body="We handle the whole chain: supplier → warehouse → sea or air freight → port of destination. You receive clean paperwork and a tracking link per shipment."
          />
        </div>
      </section>

      {/* Case studies */}
      {featured.length > 0 ? (
        <section className="bg-zinc-50 py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="mb-8 flex items-end justify-between">
              <div>
                <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-red-700">
                  Evidence
                </div>
                <h2 className="text-3xl font-bold md:text-4xl">
                  Selected deployments
                </h2>
              </div>
              <Link
                href="/site/case-studies"
                className="hidden items-center gap-2 text-sm font-semibold text-red-700 hover:text-red-800 md:flex"
              >
                All case studies <ArrowRight size={14} />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {featured.map((cs) => (
                <Link
                  key={cs.id}
                  href={`/site/case-studies/${cs.slug}`}
                  className="group overflow-hidden rounded-xl border border-zinc-200 bg-white transition-shadow hover:shadow-md"
                >
                  <div className="p-6">
                    <div className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-zinc-500">
                      {cs.country ? <span>{cs.country}</span> : null}
                      {cs.productCategory ? (
                        <>
                          <span>·</span>
                          <span>{cs.productCategory}</span>
                        </>
                      ) : null}
                    </div>
                    <h3 className="mb-2 text-lg font-bold group-hover:text-red-700">
                      {cs.title}
                    </h3>
                    {cs.subtitle ? (
                      <p className="mb-3 text-sm text-zinc-600">
                        {cs.subtitle}
                      </p>
                    ) : null}
                    {cs.metrics.length > 0 ? (
                      <div className="mb-3 flex flex-wrap gap-2 border-t border-zinc-100 pt-3">
                        {cs.metrics
                          .filter((m) => m.emphasis)
                          .slice(0, 2)
                          .map((m, i) => (
                            <span
                              key={i}
                              className="rounded bg-red-50 px-2 py-1 text-xs font-semibold text-red-700"
                            >
                              {m.label}: {m.value}
                            </span>
                          ))}
                      </div>
                    ) : null}
                    <div className="mt-4 flex items-center gap-1 text-sm font-semibold text-red-700">
                      Read full case <ArrowRight size={14} />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Services teaser */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="mb-10">
          <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-red-700">
            What we do
          </div>
          <h2 className="text-3xl font-bold md:text-4xl">
            The sourcing stack, end to end
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[
            "Line specification & supplier shortlist",
            "Factory inspection & risk screening",
            "Gulf-climate engineering modifications",
            "Purchase, escrow, and freight consolidation",
            "Packing list, commercial invoice, certificates",
            "Sea or air freight to port of destination",
            "Client tracking link per shipment",
            "Installation support & spare parts",
          ].map((item) => (
            <div
              key={item}
              className="flex items-start gap-3 rounded-lg border border-zinc-200 p-4"
            >
              <CheckCircle2 className="mt-0.5 shrink-0 text-red-600" size={18} />
              <span className="text-sm text-zinc-800">{item}</span>
            </div>
          ))}
        </div>
        <div className="mt-10 text-center">
          <Link
            href="/site/services"
            className="inline-flex items-center gap-2 rounded-md border border-red-200 bg-white px-6 py-3 text-sm font-semibold text-red-700 hover:bg-red-50"
          >
            Full service breakdown
            <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-zinc-900 py-20 text-white">
        <div className="mx-auto max-w-4xl px-6 text-center">
          <h2 className="text-3xl font-bold md:text-4xl">
            Planning your next AAC line?
          </h2>
          <p className="mt-4 text-zinc-300">
            Tell us your target capacity, destination, and timeline. We&apos;ll come
            back with a feasibility note and a short supplier shortlist.
          </p>
          <div className="mt-8 flex justify-center">
            <Link
              href="/site/quote-request"
              className="flex items-center gap-2 rounded-md bg-red-600 px-8 py-4 text-base font-semibold text-white hover:bg-red-700"
            >
              Start a quote <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <div className="text-3xl font-bold text-red-700 md:text-4xl">{value}</div>
      <div className="mt-1 text-xs uppercase tracking-wider text-zinc-500">
        {label}
      </div>
    </div>
  );
}

function ValueCard({
  icon,
  title,
  body,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-6">
      <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-md bg-red-100 text-red-700">
        {icon}
      </div>
      <h3 className="mb-2 text-lg font-bold">{title}</h3>
      <p className="text-sm text-zinc-600">{body}</p>
    </div>
  );
}
