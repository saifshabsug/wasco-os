import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, CheckCircle2, Factory, Shield, Truck } from "lucide-react";
import { listCaseStudies } from "@/lib/data/case-studies";
import { getDict } from "@/lib/i18n/dictionary";

export const metadata: Metadata = {
  title:
    "Wasco Trading — خطوط انتاج AAC مخصصة للخليج، من مصانع الصين",
  description:
    "نوفر خطوط انتاج AAC ومعدات صناعية مخصصة لظروف تشغيل الخليج. انظمة كهربائية وتبريد معاد هندستها لـ 45 درجة مئوية. سورسنج مستقل، ضبط جودة، وتركيب ميداني.",
};

export default async function SiteHomeArPage() {
  const dict = getDict("ar");
  const caseStudies = await listCaseStudies({
    publishedOnly: true,
    language: "en",
  });
  const featured = caseStudies.slice(0, 3);

  return (
    <div dir="rtl" className="font-sans">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-bl from-zinc-900 via-zinc-800 to-red-900 text-white">
        <div className="mx-auto max-w-7xl px-6 py-20 md:py-28">
          <div className="max-w-3xl">
            <div className="mb-4 inline-flex items-center rounded-full border border-white/20 bg-white/5 px-3 py-1 text-xs font-medium uppercase tracking-wider text-white/80">
              {dict.hero.kicker}
            </div>
            <h1 className="text-4xl font-bold leading-tight md:text-6xl">
              {dict.hero.titlePart1}{" "}
              <span className="text-red-400">{dict.hero.titlePart2}</span>
              {dict.hero.titleTail}
            </h1>
            <p className="mt-6 text-lg text-zinc-200 md:text-xl">
              {dict.hero.description}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/site/quote-request"
                className="flex items-center gap-2 rounded-md bg-red-600 px-6 py-3 text-sm font-semibold text-white hover:bg-red-700"
              >
                {dict.hero.primaryCta}
                <ArrowLeft size={16} />
              </Link>
              <Link
                href="/site/case-studies"
                className="flex items-center gap-2 rounded-md border border-white/30 bg-white/5 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10"
              >
                {dict.hero.secondaryCta}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats strip */}
      <section className="border-b border-zinc-200 bg-zinc-50">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-6 py-10 md:grid-cols-4">
          <Stat value="1000+" label={dict.stats.vetted} />
          <Stat value="8" label={dict.stats.focus} />
          <Stat value="45°م" label={dict.stats.ambient} />
          <Stat value="22%" label={dict.stats.output} />
        </div>
      </section>

      {/* Value props */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="mb-12 max-w-2xl">
          <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-red-700">
            {dict.valueProps.kicker}
          </div>
          <h2 className="text-3xl font-bold md:text-4xl">
            {dict.valueProps.title}
          </h2>
          <p className="mt-4 text-base text-zinc-600">{dict.valueProps.body}</p>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {dict.valueProps.cards.map((c, i) => (
            <ValueCard
              key={i}
              icon={
                i === 0 ? (
                  <Factory size={22} />
                ) : i === 1 ? (
                  <Shield size={22} />
                ) : (
                  <Truck size={22} />
                )
              }
              title={c.title}
              body={c.body}
            />
          ))}
        </div>
      </section>

      {/* Case studies */}
      {featured.length > 0 ? (
        <section className="bg-zinc-50 py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="mb-8 flex items-end justify-between">
              <div>
                <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-red-700">
                  {dict.cases.kicker}
                </div>
                <h2 className="text-3xl font-bold md:text-4xl">
                  {dict.cases.title}
                </h2>
              </div>
              <Link
                href="/site/case-studies"
                className="hidden items-center gap-2 text-sm font-semibold text-red-700 hover:text-red-800 md:flex"
              >
                {dict.cases.all} <ArrowLeft size={14} />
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
                    </div>
                    <h3 className="mb-2 text-lg font-bold group-hover:text-red-700">
                      {cs.title}
                    </h3>
                    {cs.subtitle ? (
                      <p className="mb-3 text-sm text-zinc-600">
                        {cs.subtitle}
                      </p>
                    ) : null}
                    <div className="mt-4 flex items-center gap-1 text-sm font-semibold text-red-700">
                      {dict.cases.read} <ArrowLeft size={14} />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Services */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="mb-10">
          <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-red-700">
            {dict.services.kicker}
          </div>
          <h2 className="text-3xl font-bold md:text-4xl">
            {dict.services.title}
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {dict.services.items.map((item) => (
            <div
              key={item}
              className="flex items-start gap-3 rounded-lg border border-zinc-200 p-4"
            >
              <CheckCircle2 className="mt-0.5 shrink-0 text-red-600" size={18} />
              <span className="text-sm text-zinc-800">{item}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-zinc-900 py-20 text-white">
        <div className="mx-auto max-w-4xl px-6 text-center">
          <h2 className="text-3xl font-bold md:text-4xl">{dict.cta.title}</h2>
          <p className="mt-4 text-zinc-300">{dict.cta.body}</p>
          <div className="mt-8 flex justify-center">
            <Link
              href="/site/quote-request"
              className="flex items-center gap-2 rounded-md bg-red-600 px-8 py-4 text-base font-semibold text-white hover:bg-red-700"
            >
              {dict.cta.button} <ArrowLeft size={16} />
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
