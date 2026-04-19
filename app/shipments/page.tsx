import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { listShipments } from "@/lib/data/shipments";
import { Plus } from "lucide-react";

const STATUS_STYLE: Record<string, string> = {
  created: "bg-zinc-100 text-zinc-700",
  in_transit: "bg-blue-100 text-blue-800",
  customs: "bg-amber-100 text-amber-800",
  delivered: "bg-green-100 text-green-800",
  exception: "bg-red-100 text-red-700",
};

export default async function ShipmentsPage() {
  const shipments = await listShipments();
  return (
    <div>
      <PageHeader
        title="Shipments"
        description="Track every outgoing shipment. Each one has a client-facing tracking link."
        action={
          <Link
            href="/shipments/new"
            className="flex items-center gap-2 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
            <Plus size={16} /> New Shipment
          </Link>
        }
      />
      <div className="px-8 py-6">
        <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 text-left text-xs uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-4 py-3">Number</th>
                <th className="px-4 py-3">Client</th>
                <th className="px-4 py-3">Mode</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Route</th>
                <th className="px-4 py-3">ETA</th>
                <th className="px-4 py-3">Events</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {shipments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-zinc-500">
                    No shipments yet.
                  </td>
                </tr>
              ) : (
                shipments.map((s) => (
                  <tr key={s.id} className="hover:bg-zinc-50">
                    <td className="px-4 py-3">
                      <Link
                        href={`/shipments/${s.id}`}
                        className="font-mono text-xs font-semibold text-red-700 hover:underline"
                      >
                        {s.shipmentNumber}
                      </Link>
                    </td>
                    <td className="px-4 py-3">{s.clientName ?? "—"}</td>
                    <td className="px-4 py-3 text-zinc-600">{s.mode}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded px-2 py-0.5 text-xs font-medium ${STATUS_STYLE[s.status] ?? STATUS_STYLE.created}`}
                      >
                        {s.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-zinc-600">
                      {s.originPort ?? "—"} → {s.destinationPort ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-zinc-600">
                      {s.eta ? new Date(s.eta).toLocaleDateString() : "—"}
                    </td>
                    <td className="px-4 py-3 text-right text-zinc-600">
                      {s.events.length}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
