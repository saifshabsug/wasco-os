import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

function formatMoney(n: number) {
  return n.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export default async function PortalDocumentsPage() {
  const session = await auth();
  const clientId = session?.user?.clientId;
  if (!clientId) redirect("/login");

  const documents = await prisma.document.findMany({
    where: { clientId },
    orderBy: { docDate: "desc" },
  });

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Your documents</h1>
      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 text-left text-xs uppercase tracking-wide text-zinc-500">
            <tr>
              <th className="px-4 py-3">Number</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {documents.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-zinc-500">
                  No documents yet.
                </td>
              </tr>
            ) : (
              documents.map((d) => (
                <tr key={d.id} className="hover:bg-zinc-50">
                  <td className="px-4 py-3 font-mono text-xs font-semibold">
                    {d.docNumber}
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded bg-zinc-100 px-2 py-0.5 text-xs font-semibold">
                      {d.docType}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-zinc-600">
                    {new Date(d.docDate).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded border border-zinc-200 px-2 py-0.5 text-xs uppercase text-zinc-600">
                      {d.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs">
                    $ {formatMoney(d.totalAmount)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
