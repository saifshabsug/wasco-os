import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, CheckCircle2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Services — Wasco Trading",
  description:
    "End-to-end sourcing: supplier shortlist, factory inspection, Gulf-climate engineering, logistics, and installation support for AAC production lines and industrial machinery.",
};

const PHASES = [
  {
    step: "01",
    title: "Scope & feasibility",
    bullets: [
      "Line capacity target (m³/day) and block specs",
      "Site conditions: ambient, power, floor area",
      "Budget window and delivery timeline",
      "Short written feasibility note within 5 business days",
    ],
  },
  {
    step: "02",
    title: "Supplier shortlist",
    bullets: [
      "We draw from ~50 vetted AAC-focused Chinese manufacturers",
      "Blind price check against 3-4 comparable suppliers",
      "Factory photos, registration, and export history pulled",
      "Ranked shortlist with our recommendation",
    ],
  },
  {
    step: "03",
    title: "Engineering modifications",
    bullets: [
      "Electrical cabinet upgrade (IP54→IP55, oversized VFD, ambient-rated thermals)",
      "Hydraulic oil/thermal re-spec for 45°C summer operation",
      "Autoclave cooling circuit re-sizing when applicable",
      "Spec handed back to supplier as binding scope",
    ],
  },
  {
    step: "04",
    title: "Inspection & escrow",
    bullets: [
      "Factory visit + video walk-through pre-production",
      "Staged payments tied to production milestones",
      "Pre-shipment inspection at our Dongguan warehouse",
      "Photographic + video record of packaging",
    ],
  },
  {
    step: "05",
    title: "Logistics",
    bullets: [
      "Sea (LCL / FCL) or air freight depending on urgency",
      "Consolidation across suppliers when helpful",
      "Commercial invoice, packing list, certificate of origin",
      "HS codes and destination-specific paperwork",
    ],
  },
  {
    step: "06",
    title: "Delivery & support",
    bullets: [
      "Live tracking link shared with you per shipment",
      "Port clearance coordination (your side)",
      "Installation / commissioning support on request",
      "Spare parts relationship for the full line lifetime",
    ],
  },
];

export default function ServicesPage() {
  return (
    <div>
      <section className="border-b border-zinc-200 bg-gradient-to-br from-zinc-50 to-white">
        <div className="mx-auto max-w-7xl px-6 py-16 md:py-20">
          <div className="max-w-3xl">
            <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-red-700">
              Services
            </div>
            <h1 className="text-4xl font-bold md:text-5xl">
              Six phases. One accountable team.
            </h1>
            <p className="mt-4 text-lg text-zinc-600">
              We take responsibility from the spec conversation all the way
              through post-delivery. No hand-offs to third-party agents.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="space-y-6">
          {PHASES.map((p) => (
            <div
              key={p.step}
              className="rounded-xl border border-zinc-200 bg-white p-6 md:p-8"
            >
              <div className="grid grid-cols-1 gap-6 md:grid-cols-[auto_1fr]">
                <div className="md:w-28">
                  <div className="font-mono text-4xl font-bold text-red-700">
                    {p.step}
                  </div>
                </div>
                <div>
                  <h2 className="mb-4 text-2xl font-bold">{p.title}</h2>
                  <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    {p.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2 text-sm">
                        <CheckCircle2
                          size={16}
                          className="mt-0.5 shrink-0 text-red-600"
                        />
                        <span className="text-zinc-700">{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-16 rounded-xl bg-zinc-900 px-8 py-10 text-center text-white">
          <h3 className="text-2xl font-bold">
            Ready to discuss a specific line?
          </h3>
          <p className="mt-2 text-zinc-300">
            Send us the specs. We&apos;ll come back with a feasibility note.
          </p>
          <Link
            href="/site/quote-request"
            className="mt-6 inline-flex items-center gap-2 rounded-md bg-red-600 px-6 py-3 text-sm font-semibold hover:bg-red-700"
          >
            Request a quote <ArrowRight size={14} />
          </Link>
        </div>
      </section>
    </div>
  );
}
