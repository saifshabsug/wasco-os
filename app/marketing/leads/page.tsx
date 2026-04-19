import { PageHeader } from "@/components/PageHeader";
import { LeadRow } from "@/components/LeadRow";
import { listLeads } from "@/lib/data/leads";
import { aiEnabled } from "@/lib/ai/claude";
import { prisma } from "@/lib/db";

export default async function LeadsPage(props: PageProps<"/marketing/leads">) {
  const searchParams = await props.searchParams;
  const statusParam =
    typeof searchParams.status === "string" ? searchParams.status : undefined;
  const leads = await listLeads({ status: statusParam });

  const byStatus = await prisma.lead.groupBy({
    by: ["status"],
    _count: true,
  });
  const counts = new Map(byStatus.map((g) => [g.status, g._count]));
  const totalNew = counts.get("new") ?? 0;

  return (
    <div>
      <PageHeader
        title="Leads"
        description={`Inbound quote requests and contact messages. ${totalNew} new.`}
      />

      <div className="grid grid-cols-5 gap-3 border-b border-zinc-200 bg-white px-8 py-4">
        {["new", "contacted", "qualified", "won", "lost"].map((s) => (
          <a
            key={s}
            href={`/marketing/leads?status=${s}`}
            className={`rounded-md border border-zinc-200 bg-white p-3 text-center text-xs hover:border-zinc-300 ${
              statusParam === s ? "ring-2 ring-red-600" : ""
            }`}
          >
            <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
              {s}
            </div>
            <div className="mt-1 text-xl font-bold">{counts.get(s) ?? 0}</div>
          </a>
        ))}
      </div>

      <div className="px-8 py-6">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-500">
            {statusParam ? `${statusParam} (${leads.length})` : `All leads (${leads.length})`}
          </h3>
          {statusParam ? (
            <a
              href="/marketing/leads"
              className="text-xs text-zinc-500 hover:text-zinc-700"
            >
              Clear filter
            </a>
          ) : null}
        </div>
        <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 text-left text-xs uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-4 py-3">Lead</th>
                <th className="px-4 py-3">Country</th>
                <th className="px-4 py-3">Source</th>
                <th className="px-4 py-3">Interest</th>
                <th className="px-4 py-3">AI Score</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Received</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {leads.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-zinc-500">
                    No leads yet. Quote forms on the public site will land here.
                  </td>
                </tr>
              ) : (
                leads.map((l) => (
                  <LeadRow key={l.id} lead={l} aiEnabled={aiEnabled()} />
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
