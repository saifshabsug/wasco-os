import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "About — Wasco Trading",
  description:
    "A small, accountable sourcing practice focused on AAC production lines from China, engineered for the Gulf.",
};

export default function AboutPage() {
  return (
    <div>
      <section className="border-b border-zinc-200 bg-zinc-50">
        <div className="mx-auto max-w-4xl px-6 py-16 md:py-20">
          <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-red-700">
            About
          </div>
          <h1 className="text-4xl font-bold md:text-5xl">
            We&apos;re a focused, accountable sourcing practice.
          </h1>
          <p className="mt-6 text-lg text-zinc-700">
            Wasco Trading is an operator-led business built around a single
            thesis: Gulf industrial buyers deserve Chinese manufacturing quality
            <em> plus </em>
            real engineering adaptation, <strong>without</strong> the opacity
            that usually comes with the territory.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-6 py-12 md:py-16">
        <div className="space-y-10 text-zinc-800">
          <div>
            <h2 className="mb-3 text-2xl font-bold">What we believe</h2>
            <p className="leading-relaxed text-zinc-700">
              The conventional China-to-Gulf sourcing model delivers a standard
              catalog spec, collects a commission, and leaves the buyer to
              absorb whatever derating and surprises follow. We don&apos;t
              operate that way. Every line we source gets explicit
              modifications for Gulf operating conditions — electrical, cooling,
              hydraulic — <em>before</em> it ships.
            </p>
          </div>

          <div>
            <h2 className="mb-3 text-2xl font-bold">Why AAC specifically</h2>
            <p className="leading-relaxed text-zinc-700">
              95% of what we do is AAC (Autoclaved Aerated Concrete)
              machinery — production lines, components, replacement parts. We
              picked this niche because it&apos;s one where the derating
              problem is acute (high-temperature autoclaves + Gulf ambient =
              compounded thermal stress) and where most sourcing firms simply
              don&apos;t know the technical details well enough to catch the
              issues. Eight years of focus has built a network of ~1,000
              vetted Chinese manufacturers and a working mental model of what
              actually survives in the field.
            </p>
          </div>

          <div>
            <h2 className="mb-3 text-2xl font-bold">How we&apos;re structured</h2>
            <p className="leading-relaxed text-zinc-700">
              Small team, by design. The operator signs every quote, attends
              every factory inspection, and owns the communication with you end
              to end. No offshore sales people, no hand-offs, no
              impossible-to-reach account manager. Our China office is in
              Dongguan — we live on the ground in the factory ecosystem we
              source from.
            </p>
          </div>

          <div>
            <h2 className="mb-3 text-2xl font-bold">Our moat</h2>
            <p className="leading-relaxed text-zinc-700">
              Specific technical adaptations for Gulf climate that other
              sourcing firms don&apos;t execute. Real in-country
              commissioning on the first-ever deployment of each line
              configuration. A supplier-relationship database that flags
              patterns — who&apos;s drifting on quality, who&apos;s under new
              management, who quietly moved factories. These details compound.
            </p>
          </div>
        </div>

        <div className="mt-16 rounded-xl bg-zinc-900 p-8 text-center text-white md:p-12">
          <h3 className="text-2xl font-bold">Let&apos;s talk specs.</h3>
          <p className="mt-3 text-zinc-300">
            We answer faster when the question is concrete. Send us what
            you&apos;re planning.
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
