import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { listClients } from "@/lib/data/clients";
import { prisma } from "@/lib/db";
import { Plus } from "lucide-react";

export default async function ClientsPage() {
  const clients = await listClients();
  const docCounts = await prisma.document.groupBy({
    by: ["clientId"],
    _count: true,
    _sum: { totalAmount: true },
  });
  const metricByClient = new Map(
    docCounts.map((d) => [
      d.clientId,
      { count: d._count, total: d._sum.totalAmount ?? 0 },
    ])
  );

  return (
    <div>
      <PageHeader
        title="Clients"
        description="Companies you sell to."
        action={
          <Link
            href="/clients/new"
            className="flex items-center gap-2 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
            <Plus size={16} /> New Client
          </Link>
        }
      />
      <div className="px-8 py-6">
        <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 text-left text-xs uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Country</th>
                <th className="px-4 py-3">Contacts</th>
                <th className="px-4 py-3">Credit Days</th>
                <th className="px-4 py-3 text-right">Docs</th>
                <th className="px-4 py-3 text-right">Lifetime Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {clients.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-zinc-500">
                    No clients yet. Create your first one.
                  </td>
                </tr>
              ) : (
                clients.map((c) => {
                  const m = metricByClient.get(c.id);
                  return (
                    <tr key={c.id} className="hover:bg-zinc-50">
                      <td className="px-4 py-3">
                        <Link
                          href={`/clients/${c.id}`}
                          className="font-medium text-red-700 hover:underline"
                        >
                          {c.name}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-zinc-600">
                        {c.countryCode}
                      </td>
                      <td className="px-4 py-3 text-zinc-600">
                        {c.contacts.map((ct) => ct.name).join(", ") || "—"}
                      </td>
                      <td className="px-4 py-3 text-zinc-600">{c.creditDays}</td>
                      <td className="px-4 py-3 text-right">{m?.count ?? 0}</td>
                      <td className="px-4 py-3 text-right font-mono text-xs">
                        $ {(m?.total ?? 0).toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
