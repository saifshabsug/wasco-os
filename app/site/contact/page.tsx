import type { Metadata } from "next";
import { ContactForm } from "@/components/site/ContactForm";
import { Mail, MapPin, Phone } from "lucide-react";

export const metadata: Metadata = {
  title: "Contact — Wasco Trading",
  description: "Reach us by email, phone, or web form.",
};

export default function ContactPage() {
  return (
    <div>
      <section className="border-b border-zinc-200 bg-zinc-50">
        <div className="mx-auto max-w-7xl px-6 py-16">
          <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-red-700">
            Contact
          </div>
          <h1 className="text-4xl font-bold md:text-5xl">Get in touch</h1>
          <p className="mt-4 max-w-2xl text-lg text-zinc-600">
            For quotes, use the{" "}
            <a
              href="/site/quote-request"
              className="font-semibold text-red-700 underline"
            >
              structured form
            </a>{" "}
            — it helps us come back faster. For anything else, the form or
            direct contacts below work.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 py-12 md:grid-cols-3">
        <div className="space-y-6 md:col-span-1">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-10 w-10 items-center justify-center rounded-md bg-red-100 text-red-700">
              <Mail size={18} />
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Email
              </div>
              <a
                href="mailto:info@wascotrading.com"
                className="text-sm font-semibold text-zinc-900 hover:text-red-700"
              >
                info@wascotrading.com
              </a>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-10 w-10 items-center justify-center rounded-md bg-red-100 text-red-700">
              <Phone size={18} />
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Mobile / WhatsApp / WeChat
              </div>
              <a
                href="tel:+8613026611145"
                className="text-sm font-semibold text-zinc-900 hover:text-red-700"
              >
                +86 130-266-11145
              </a>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-10 w-10 items-center justify-center rounded-md bg-red-100 text-red-700">
              <MapPin size={18} />
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                China Office
              </div>
              <div className="text-sm text-zinc-700">
                Dongguan City, Dongcheng District<br />
                Hengchi Road, Business Office 2512
              </div>
            </div>
          </div>
        </div>

        <div className="md:col-span-2">
          <ContactForm />
        </div>
      </section>
    </div>
  );
}
