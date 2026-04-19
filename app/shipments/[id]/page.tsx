import { notFound } from "next/navigation";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { ShipmentForm } from "@/components/ShipmentForm";
import { ShipmentEventsEditor } from "@/components/ShipmentEventsEditor";
import { getShipment } from "@/lib/data/shipments";
import { prisma } from "@/lib/db";
import { ExternalLink, Copy as CopyIcon } from "lucide-react";
import { CopyButton } from "@/components/CopyButton";

export default async function ShipmentDetailPage(
  props: PageProps<"/shipments/[id]">
) {
  const { id } = await props.params;
  const [shipment, clients, docs] = await Promise.all([
    getShipment(id),
    prisma.client.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    prisma.document.findMany({
      where: { docType: { in: ["NV", "CI", "PR"] } },
      select: { id: true, docNumber: true },
      orderBy: { docDate: "desc" },
      take: 500,
    }),
  ]);
  if (!shipment) notFound();

  const trackUrl = `/track/${shipment.trackingToken}`;

  return (
    <div>
      <PageHeader
        title={shipment.shipmentNumber}
        description={`${shipment.clientName ?? "No client"} · ${shipment.mode} · status: ${shipment.status}`}
      />
      <div className="space-y-6 px-8 py-6">
        <section className="rounded-xl border border-blue-200 bg-blue-50 p-4">
          <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-blue-800">
            Public tracking link (share with your client)
          </div>
          <div className="flex items-center gap-2">
            <Link
              href={trackUrl}
              target="_blank"
              className="flex-1 font-mono text-sm text-blue-900 underline"
            >
              {trackUrl}
            </Link>
            <CopyButton text={trackUrl} />
            <Link
              href={trackUrl}
              target="_blank"
              className="rounded p-1 text-blue-700 hover:bg-blue-100"
            >
              <ExternalLink size={14} />
            </Link>
          </div>
        </section>

        <ShipmentEventsEditor
          shipmentId={shipment.id}
          events={shipment.events}
        />

        <ShipmentForm
          clients={clients}
          docs={docs}
          initial={{
            id: shipment.id,
            clientId: shipment.clientId,
            documentId: shipment.documentId,
            trackingNumber: shipment.trackingNumber,
            carrier: shipment.carrier,
            mode: shipment.mode,
            status: shipment.status,
            originPort: shipment.originPort,
            destinationPort: shipment.destinationPort,
            etd: shipment.etd,
            eta: shipment.eta,
            actualDeparture: shipment.actualDeparture,
            actualArrival: shipment.actualArrival,
            notes: shipment.notes,
          }}
        />
      </div>
    </div>
  );
}
