import Link from "next/link";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/PageHeader";
import { DOCUMENT_TYPE_LABELS, type DocumentType } from "@/lib/types";
import { agingReport } from "@/lib/data/payments";
import {
  cashFlowForecast,
  repeatOrderCandidates,
} from "@/lib/data/forecast";
import { FilePlus } from "lucide-react";

function formatMoney(n: number) {
  return n.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatDate(d: Date) {
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit",
  });
}

export default async function DashboardPage() {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const [
    totalClients,
    totalSuppliers,
    quotesOpen,
    invoicesOpen,
    docsThisMonth,
    recentDocs,
    aging,
    forecast,
    repeats,
    newLeadsCount,
    recentLeads,
  ] = await Promise.all([
    prisma.client.count(),
    prisma.supplier.count(),
    prisma.document.count({
      where: { docType: "QT", status: { in: ["draft", "sent"] } },
    }),
    prisma.document.aggregate({
      where: { docType: { in: ["NV", "CI"] }, status: { not: "paid" } },
      _sum: { totalAmount: true },
      _count: true,
    }),
    prisma.document.count({ where: { docDate: { gte: monthStart } } }),
    prisma.document.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { client: { select: { name: true } } },
    }),
    agingReport(now),
    cashFlowForecast(now),
    repeatOrderCandidates(),
    prisma.lead.count({ where: { status: "new" } }),
    prisma.lead.findMany({
      where: { status: "new" },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  const totalOutstanding = aging.reduce((s, r) => s + r.outstanding, 0);
  const totalForecast = forecast.reduce((s, b) => s + b.expected, 0);

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Snapshot of Wasco operations today."
        action={
          <Link
            href="/documents/new"
            className="flex items-center gap-2 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
            <FilePlus size={16} /> New Document
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-4 px-8 py-6 md:grid-cols-5">
        <Card label="Clients" value={totalClients} href="/clients" />
        <Card label="Suppliers" value={totalSuppliers} href="/suppliers" />
        <Card
          label="Open Quotes"
          value={quotesOpen}
          href="/documents?docType=QT"
        />
        <Card
          label="Docs this month"
          value={docsThisMonth}
          href="/documents"
        />
        <Card
          label="New Leads"
          value={newLeadsCount}
          href="/marketing/leads?status=new"
          highlight={newLeadsCount > 0}
        />
      </div>

      {recentLeads.length > 0 ? (
        <div className="px-8 pb-2">
          <div className="rounded-xl border border-red-200 bg-red-50 p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-red-700">
                New leads waiting
              </h2>
              <Link
                href="/marketing/leads?status=new"
                className="text-xs font-semibold text-red-700 underline"
              >
                View all →
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-3">
              {recentLeads.map((l) => (
                <div
                  key={l.id}
                  className="rounded-md border border-red-100 bg-white p-3 text-xs"
                >
                  <div className="text-sm font-semibold">{l.name}</div>
                  <div className="mt-0.5 text-zinc-500">
                    {[l.country, l.company, l.role]
                      .filter(Boolean)
                      .join(" · ") || l.source}
                  </div>
                  {l.productInterest ? (
                    <div className="mt-1 line-clamp-2 text-zinc-700">
                      {l.productInterest}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 px-8 pb-6 lg:grid-cols-3">
        <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm lg:col-span-2">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-zinc-500">
            Recent documents
          </h2>
          <div className="divide-y divide-zinc-100">
            {recentDocs.length === 0 ? (
              <div className="py-8 text-center text-sm text-zinc-500">
                No documents yet. Create your first one.
              </div>
            ) : (
              recentDocs.map((d) => (
                <Link
                  key={d.id}
                  href={`/documents/${d.id}`}
                  className="flex items-center justify-between gap-4 py-3 text-sm hover:bg-zinc-50"
                >
                  <div>
                    <div className="font-mono text-xs font-semibold">
                      {d.docNumber}
                    </div>
                    <div className="mt-0.5 text-xs text-zinc-500">
                      {DOCUMENT_TYPE_LABELS[d.docType as DocumentType]} •{" "}
                      {d.client.name}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-semibold">
                      $ {formatMoney(d.totalAmount)}
                    </div>
                    <div className="mt-0.5 text-[10px] uppercase text-zinc-400">
                      {d.status}
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
          <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-zinc-500">
            Receivables
          </h2>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-red-700">
              $ {formatMoney(invoicesOpen._sum.totalAmount ?? 0)}
            </span>
            <span className="text-xs text-zinc-500">
              across {invoicesOpen._count} invoice{invoicesOpen._count === 1 ? "" : "s"}
            </span>
          </div>
          <div className="mt-5 border-t border-zinc-100 pt-3">
            <div className="text-xs text-zinc-500">Outstanding (Aging)</div>
            <div className="mt-1 text-lg font-semibold">
              $ {formatMoney(totalOutstanding)}
            </div>
          </div>
          <Link
            href="/statement"
            className="mt-4 inline-block text-xs font-medium text-red-700 underline"
          >
            See Aging Report →
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 px-8 pb-8 lg:grid-cols-2">
        <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
              Cash Flow Forecast · next 90 days
            </h2>
            <div className="text-xs text-zinc-500">
              Total: $ {formatMoney(totalForecast)}
            </div>
          </div>
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="py-2">Window</th>
                <th className="py-2 text-right">Invoices</th>
                <th className="py-2 text-right">Expected</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {forecast.map((b) => (
                <tr key={b.label}>
                  <td className="py-2 text-zinc-700">
                    {b.label}
                    {b.overdue > 0 ? (
                      <span className="ml-2 rounded bg-red-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-red-700">
                        overdue
                      </span>
                    ) : null}
                  </td>
                  <td className="py-2 text-right text-zinc-500">
                    {b.documentCount}
                  </td>
                  <td
                    className={`py-2 text-right font-mono text-xs ${
                      b.label === "Overdue"
                        ? "text-red-700"
                        : "text-zinc-900"
                    }`}
                  >
                    $ {formatMoney(b.expected)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
              Repeat-order candidates
            </h2>
            <span className="text-xs text-zinc-500">
              Idle &gt; 180 days
            </span>
          </div>
          <div className="divide-y divide-zinc-100">
            {repeats.length === 0 ? (
              <div className="py-8 text-center text-sm text-zinc-500">
                No idle clients (yet). Keep selling!
              </div>
            ) : (
              repeats.map((r) => (
                <Link
                  key={r.clientId}
                  href={`/clients/${r.clientId}`}
                  className="flex items-center justify-between gap-4 py-3 text-sm hover:bg-zinc-50"
                >
                  <div>
                    <div className="font-medium">{r.clientName}</div>
                    <div className="mt-0.5 text-xs text-zinc-500">
                      Last order{" "}
                      {r.lastDocDate ? formatDate(r.lastDocDate) : "—"} (
                      {r.daysSinceLast} days ago)
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-semibold text-zinc-900">
                      $ {formatMoney(r.lifetimeValue)}
                    </div>
                    <div className="mt-0.5 text-[10px] uppercase text-zinc-400">
                      LTV
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Card({
  label,
  value,
  href,
  highlight,
}: {
  label: string;
  value: number | string;
  href?: string;
  highlight?: boolean;
}) {
  const inner = (
    <div
      className={`rounded-xl border p-5 shadow-sm transition-colors ${
        highlight
          ? "border-red-300 bg-red-50 hover:border-red-400"
          : "border-zinc-200 bg-white hover:border-zinc-300"
      }`}
    >
      <div
        className={`text-xs font-semibold uppercase tracking-wide ${highlight ? "text-red-700" : "text-zinc-500"}`}
      >
        {label}
      </div>
      <div
        className={`mt-2 text-3xl font-bold ${highlight ? "text-red-700" : ""}`}
      >
        {value}
      </div>
    </div>
  );
  return href ? <Link href={href}>{inner}</Link> : inner;
}
