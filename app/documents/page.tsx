import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { listDocuments } from "@/lib/data/documents";
import { listClients } from "@/lib/data/clients";
import { pnlByDocIds } from "@/lib/data/costs";
import { auth, canViewProfit } from "@/lib/auth";
import { DOCUMENT_TYPES, DOCUMENT_TYPE_LABELS, type DocumentType } from "@/lib/types";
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

export default async function DocumentsPage(props: PageProps<"/documents">) {
  const searchParams = await props.searchParams;
  const docTypeParam =
    typeof searchParams.docType === "string"
      ? (searchParams.docType as DocumentType)
      : undefined;
  const clientIdParam =
    typeof searchParams.clientId === "string" ? searchParams.clientId : undefined;
  const statusParam =
    typeof searchParams.status === "string" ? searchParams.status : undefined;
  const searchParam =
    typeof searchParams.q === "string" ? searchParams.q : undefined;

  const session = await auth();
  const showProfit = canViewProfit((session?.user?.role as "owner" | "staff" | "accountant" | "client_user") ?? "staff");
  const [rows, clients] = await Promise.all([
    listDocuments({
      docType: docTypeParam,
      clientId: clientIdParam,
      status: statusParam,
      search: searchParam,
    }),
    listClients(),
  ]);
  const pnlMap = await pnlByDocIds(rows.map((r) => r.id));

  return (
    <div>
      <PageHeader
        title="Documents"
        description="All quotations, invoices, proformas, commercial invoices, and packing lists."
        action={
          <Link
            href="/documents/new"
            className="flex items-center gap-2 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
            <FilePlus size={16} /> New Document
          </Link>
        }
      />

      <div className="px-8 py-4">
        <form
          className="mb-4 flex flex-wrap items-end gap-3 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm"
          action="/documents"
          method="get"
        >
          <label className="text-xs">
            <span className="mb-1 block font-medium">Type</span>
            <select
              name="docType"
              defaultValue={docTypeParam ?? ""}
              className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm"
            >
              <option value="">All types</option>
              {DOCUMENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t} — {DOCUMENT_TYPE_LABELS[t]}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs">
            <span className="mb-1 block font-medium">Client</span>
            <select
              name="clientId"
              defaultValue={clientIdParam ?? ""}
              className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm"
            >
              <option value="">All clients</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs">
            <span className="mb-1 block font-medium">Status</span>
            <select
              name="status"
              defaultValue={statusParam ?? ""}
              className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm"
            >
              <option value="">All</option>
              <option value="draft">Draft</option>
              <option value="sent">Sent</option>
              <option value="approved">Approved</option>
              <option value="paid">Paid</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </label>
          <label className="text-xs flex-1 min-w-[200px]">
            <span className="mb-1 block font-medium">Search</span>
            <input
              name="q"
              defaultValue={searchParam ?? ""}
              placeholder="Doc # / PRQ / PO ref"
              className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm"
            />
          </label>
          <button
            type="submit"
            className="rounded-md bg-red-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-red-700"
          >
            Filter
          </button>
          <Link
            href="/documents"
            className="rounded-md border border-zinc-300 px-4 py-1.5 text-sm text-zinc-700 hover:bg-zinc-50"
          >
            Reset
          </Link>
        </form>

        <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 text-left text-xs uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Number</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Client</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Amount</th>
                {showProfit ? (
                  <th className="px-4 py-3 text-right">Profit</th>
                ) : null}
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={showProfit ? 7 : 6} className="px-4 py-10 text-center text-zinc-500">
                    No documents match these filters.
                  </td>
                </tr>
              ) : (
                rows.map((r) => {
                  const pnl = pnlMap.get(r.id);
                  const profit = pnl?.profit ?? r.totalAmount;
                  const margin = pnl?.margin ?? 0;
                  const hasCosts = (pnl?.costs ?? 0) > 0;
                  return (
                    <tr key={r.id} className="hover:bg-zinc-50">
                      <td className="px-4 py-3">
                        <span className="rounded bg-zinc-100 px-2 py-0.5 text-xs font-semibold">
                          {r.docType}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <Link
                          href={`/documents/${r.id}`}
                          className="font-mono text-xs font-semibold text-red-700 hover:underline"
                        >
                          {r.docNumber}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-zinc-600">
                        {formatDate(r.docDate)}
                      </td>
                      <td className="px-4 py-3">{r.clientName}</td>
                      <td className="px-4 py-3">
                        <span className="rounded border border-zinc-200 px-2 py-0.5 text-xs uppercase text-zinc-600">
                          {r.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-xs">
                        $ {formatMoney(r.totalAmount)}
                      </td>
                      {showProfit ? (
                        <td className="px-4 py-3 text-right font-mono text-xs">
                          {hasCosts ? (
                            <>
                              <span
                                className={
                                  profit >= 0 ? "text-green-700" : "text-red-700"
                                }
                              >
                                $ {formatMoney(profit)}
                              </span>
                              <div className="text-[10px] text-zinc-400">
                                {margin.toFixed(1)}%
                              </div>
                            </>
                          ) : (
                            <span className="text-zinc-400">—</span>
                          )}
                        </td>
                      ) : null}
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
