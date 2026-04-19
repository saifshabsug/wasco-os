import type { Metadata } from "next";
import { QuoteRequestForm } from "@/components/site/QuoteRequestForm";

export const metadata: Metadata = {
  title: "Request a Quote — Wasco Trading",
  description:
    "Tell us what you need. AAC production line, component, or whole-line feasibility. We will come back with a feasibility note within 5 business days.",
};

export default function QuoteRequestPage() {
  return (
    <div>
      <section className="border-b border-zinc-200 bg-zinc-50">
        <div className="mx-auto max-w-5xl px-6 py-16">
          <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-red-700">
            Get a quote
          </div>
          <h1 className="text-4xl font-bold md:text-5xl">
            Tell us what you&apos;re planning.
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-zinc-600">
            The more specific you are, the faster we can come back with a useful
            answer. If you don&apos;t know all the numbers yet, that&apos;s fine
            — send what you have.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-12">
        <QuoteRequestForm />
      </section>
    </div>
  );
}
