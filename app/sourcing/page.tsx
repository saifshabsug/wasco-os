import { PageHeader } from "@/components/PageHeader";
import { SourcingAgent } from "@/components/SourcingAgent";
import { AutonomousSourcing } from "@/components/AutonomousSourcing";
import { aiEnabled } from "@/lib/ai/claude";
import { getProvider } from "@/lib/scraping/providers";

export default function SourcingPage() {
  const scraperStatus = getProvider().status;
  return (
    <div>
      <PageHeader
        title="AI Sourcing"
        description="Strategy plan + autonomous agent. Scraping providers can be plugged into /lib/scraping/providers.ts."
      />
      <div className="space-y-8 px-8 py-6">
        <div className="rounded-md border border-zinc-200 bg-zinc-50 p-3 text-xs text-zinc-600">
          <span className="mr-2 font-semibold uppercase tracking-wider">
            Scraper status
          </span>
          <span
            className={`rounded px-2 py-0.5 ${scraperStatus === "live" ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}`}
          >
            {scraperStatus}
          </span>
          {scraperStatus !== "live" ? (
            <span className="ml-3">
              Platform scraping is a stub — wire up ScrapingBee or Bright Data in{" "}
              <code>lib/scraping/providers.ts</code> to enable live results.
            </span>
          ) : null}
        </div>

        <AutonomousSourcing aiEnabled={aiEnabled()} />

        <SourcingAgent aiEnabled={aiEnabled()} />
      </div>
    </div>
  );
}
