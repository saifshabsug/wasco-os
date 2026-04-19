import { PageHeader } from "@/components/PageHeader";
import { PaymentForm } from "@/components/PaymentForm";
import { prisma } from "@/lib/db";
import { agingReport, listPayments } from "@/lib/data/payments";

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

export default async function StatementPage() {
  const [payments, aging, clients, docs] = await Promise.all([
    listPayments(),
    agingReport(new Date()),
    prisma.client.findMany({ orderBy: { name: "asc" } }),
    prisma.document.findMany({
      where: { docType: { in: ["NV", "CI", "PR"] } },
      select: { id: true, docNumber: true, clientId: true },
      orderBy: { docDate: "desc" },
      take: 500,
    }),
  ]);

  const totals = {
    inflow: payments
      .filter((p) => p.direction === "in")
      .reduce((s, p) => s + p.amount, 0),
    outflow: payments
      .filter((p) => p.direction === "out")
      .reduce((s, p) => s + p.amount, 0),
    outstanding: aging.reduce((s, r) => s + r.outstanding, 0),
    bucket0_30: aging.reduce((s, r) => s + r.buckets["0_30"], 0),
    bucket31_60: aging.reduce((s, r) => s + r.buckets["31_60"], 0),
    bucket61_90: aging.reduce((s, r) => s + r.buckets["61_90"], 0),
    bucketOver: aging.reduce((s, r) => s + r.buckets.over_90, 0),
  };

  return (
    <div>
      <PageHeader
        title="Statement & Aging"
        description="Payments in/out and outstanding receivables per client."
      />

      <div className="grid grid-cols-1 gap-4 px-8 py-6 md:grid-cols-4">
        <SummaryCard label="Total inflow" value={totals.inflow} color="green" />
        <SummaryCard
          label="Total outflow"
          value={totals.outflow}
          color="amber"
        />
        <SummaryCard
          label="Outstanding"
          value={totals.outstanding}
          color="red"
        />
        <SummaryCard
          label="Over 90 days"
          value={totals.bucketOver}
          color="red"
        />
      </div>

      <div className="px-8 pb-6">
        <div className="mb-4">
          <PaymentForm
            clients={clients.map((c) => ({ id: c.id, name: c.name }))}
            docs={docs}
          />
        </div>

        <section className="mb-8 overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
          <div className="border-b border-zinc-200 px-5 py-3">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
              Aging Report
            </h2>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 text-left text-xs uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-4 py-3">Client</th>
                <th className="px-4 py-3 text-right">Invoiced</th>
                <th className="px-4 py-3 text-right">Paid</th>
                <th className="px-4 py-3 text-right">Outstanding</th>
                <th className="px-4 py-3 text-right">Current</th>
                <th className="px-4 py-3 text-right">0-30</th>
                <th className="px-4 py-3 text-right">31-60</th>
                <th className="px-4 py-3 text-right">61-90</th>
                <th className="px-4 py-3 text-right text-red-700">&gt; 90</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {aging.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="px-4 py-10 text-center text-zinc-500"
                  >
                    No clients yet.
                  </td>
                </tr>
              ) : (
                aging.map((r) => (
                  <tr key={r.clientId} className="hover:bg-zinc-50">
                    <td className="px-4 py-3 font-medium">{r.clientName}</td>
                    <td className="px-4 py-3 text-right font-mono text-xs">
                      $ {formatMoney(r.totalInvoiced)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs">
                      $ {formatMoney(r.totalPaid)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs font-semibold text-red-700">
                      $ {formatMoney(r.outstanding)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs text-zinc-500">
                      $ {formatMoney(r.buckets.current)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs">
                      $ {formatMoney(r.buckets["0_30"])}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs">
                      $ {formatMoney(r.buckets["31_60"])}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs">
                      $ {formatMoney(r.buckets["61_90"])}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs text-red-700">
                      $ {formatMoney(r.buckets.over_90)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </section>

        <section className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
          <div className="border-b border-zinc-200 px-5 py-3">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
              Payments history
            </h2>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 text-left text-xs uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Direction</th>
                <th className="px-4 py-3">Client</th>
                <th className="px-4 py-3">Document</th>
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3">Ref / Note</th>
                <th className="px-4 py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {payments.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-10 text-center text-zinc-500"
                  >
                    No payments recorded yet.
                  </td>
                </tr>
              ) : (
                payments.map((p) => (
                  <tr key={p.id} className="hover:bg-zinc-50">
                    <td className="px-4 py-3 text-zinc-600">
                      {formatDate(p.paidAt)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded px-2 py-0.5 text-xs font-medium ${
                          p.direction === "in"
                            ? "bg-green-100 text-green-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {p.direction === "in" ? "IN" : "OUT"}
                      </span>
                    </td>
                    <td className="px-4 py-3">{p.clientName ?? "—"}</td>
                    <td className="px-4 py-3 font-mono text-xs">
                      {p.docNumber ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-zinc-600">{p.method}</td>
                    <td className="px-4 py-3 text-zinc-600">
                      {p.bankRef || p.notes || "—"}
                    </td>
                    <td
                      className={`px-4 py-3 text-right font-mono text-xs ${
                        p.direction === "in"
                          ? "text-green-700"
                          : "text-amber-700"
                      }`}
                    >
                      $ {formatMoney(p.amount)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: "green" | "amber" | "red";
}) {
  const colorClass =
    color === "green"
      ? "text-green-700"
      : color === "amber"
        ? "text-amber-700"
        : "text-red-700";
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
      <div className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
        {label}
      </div>
      <div className={`mt-2 text-xl font-bold ${colorClass}`}>
        $ {value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
      </div>
    </div>
  );
}
