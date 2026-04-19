import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ExternalLink } from "lucide-react";

export default async function PortalShipmentsPage() {
  const session = await auth();
  const clientId = session?.user?.clientId;
  if (!clientId) redirect("/login");

  const shipments = await prisma.shipment.findMany({
    where: { clientId },
    orderBy: { createdAt: "desc" },
    include: { events: { orderBy: { occurredAt: "desc" }, take: 1 } },
  });

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Your shipments</h1>
      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 text-left text-xs uppercase tracking-wide text-zinc-500">
            <tr>
              <th className="px-4 py-3">Number</th>
              <th className="px-4 py-3">Mode</th>
              <th className="px-4 py-3">Route</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Last update</th>
              <th className="px-4 py-3 text-right">Track</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {shipments.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-zinc-500">
                  No shipments yet.
                </td>
              </tr>
            ) : (
              shipments.map((s) => (
                <tr key={s.id} className="hover:bg-zinc-50">
                  <td className="px-4 py-3 font-mono text-xs font-semibold">
                    {s.shipmentNumber}
                  </td>
                  <td className="px-4 py-3 text-zinc-600">{s.mode}</td>
                  <td className="px-4 py-3 text-zinc-600">
                    {s.originPort ?? "—"} → {s.destinationPort ?? "—"}
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded bg-zinc-100 px-2 py-0.5 text-xs font-medium">
                      {s.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-zinc-500">
                    {s.events[0]
                      ? new Date(s.events[0].occurredAt).toLocaleDateString()
                      : "—"}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/track/${s.trackingToken}`}
                      target="_blank"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 underline"
                    >
                      Open <ExternalLink size={12} />
                    </Link>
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
