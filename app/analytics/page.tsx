import { PageHeader } from "@/components/PageHeader";
import {
  RevenueChart,
  ClientLtvChart,
  DocTypeChart,
  SupplierSpendChart,
} from "@/components/AnalyticsCharts";
import {
  monthlyRevenue,
  clientLtv,
  docTypeBreakdown,
  supplierPerformance,
} from "@/lib/data/analytics";

export default async function AnalyticsPage() {
  const [revenue, ltv, typeBreak, supplierSpend] = await Promise.all([
    monthlyRevenue(12),
    clientLtv(15),
    docTypeBreakdown(),
    supplierPerformance(),
  ]);

  const ytdRevenue = revenue.reduce((s, m) => s + m.revenue, 0);
  const ytdDocs = revenue.reduce((s, m) => s + m.documents, 0);
  const avgDeal = ytdDocs > 0 ? ytdRevenue / ytdDocs : 0;

  return (
    <div>
      <PageHeader
        title="Analytics"
        description="Revenue, client concentration, supplier spend, and document mix."
      />

      <div className="grid grid-cols-1 gap-4 px-8 py-6 md:grid-cols-3">
        <Card
          label="Last 12 months revenue (invoices)"
          value={`$${ytdRevenue.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`}
        />
        <Card label="Invoices issued (L12M)" value={String(ytdDocs)} />
        <Card
          label="Avg deal size"
          value={`$${avgDeal.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 px-8 pb-8 xl:grid-cols-2">
        <RevenueChart data={revenue} />
        <DocTypeChart data={typeBreak} />
        <ClientLtvChart data={ltv} />
        <SupplierSpendChart data={supplierSpend} />
      </div>
    </div>
  );
}

function Card({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
      <div className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
        {label}
      </div>
      <div className="mt-2 text-2xl font-bold">{value}</div>
    </div>
  );
}
