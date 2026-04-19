import { notFound } from "next/navigation";
import { getShipmentByToken } from "@/lib/data/shipments";

const STATUS_LABEL: Record<string, string> = {
  created: "Created",
  picked_up: "Picked up",
  in_transit: "In transit",
  customs: "At customs",
  delivered: "Delivered",
  exception: "Exception",
};

const STATUS_STYLE: Record<string, string> = {
  created: "bg-zinc-100 text-zinc-700",
  picked_up: "bg-blue-100 text-blue-800",
  in_transit: "bg-blue-100 text-blue-800",
  customs: "bg-amber-100 text-amber-800",
  delivered: "bg-green-100 text-green-800",
  exception: "bg-red-100 text-red-700",
};

export default async function PublicTrackPage(
  props: PageProps<"/track/[token]">
) {
  const { token } = await props.params;
  const shipment = await getShipmentByToken(token);
  if (!shipment) notFound();

  return (
    <div className="min-h-screen bg-zinc-50 py-10">
      <div className="mx-auto max-w-3xl px-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-600 text-lg font-bold text-white">
            W
          </div>
          <div>
            <div className="text-sm font-bold leading-tight">WASCO TRADING</div>
            <div className="text-[11px] text-zinc-500">
              Shipment tracking
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
          <div className="mb-2 flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                Shipment number
              </div>
              <div className="mt-1 font-mono text-lg font-bold text-red-700">
                {shipment.shipmentNumber}
              </div>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold uppercase ${STATUS_STYLE[shipment.status] ?? STATUS_STYLE.created}`}
            >
              {STATUS_LABEL[shipment.status] ?? shipment.status}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-4 border-t border-zinc-100 pt-4 text-sm">
            <Info
              label="Carrier"
              value={
                [shipment.carrier, shipment.trackingNumber]
                  .filter(Boolean)
                  .join(" · ") || "—"
              }
            />
            <Info label="Mode" value={shipment.mode} />
            <Info
              label="Origin"
              value={shipment.originPort ?? "—"}
            />
            <Info
              label="Destination"
              value={shipment.destinationPort ?? "—"}
            />
            <Info
              label="ETD"
              value={
                shipment.etd
                  ? new Date(shipment.etd).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "2-digit",
                    })
                  : "—"
              }
            />
            <Info
              label="ETA"
              value={
                shipment.eta
                  ? new Date(shipment.eta).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "2-digit",
                    })
                  : "—"
              }
            />
          </div>
        </div>

        <div className="mt-6 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-zinc-500">
            Timeline
          </h2>
          {shipment.events.length === 0 ? (
            <p className="text-sm text-zinc-500">
              No tracking events yet. Please check back later.
            </p>
          ) : (
            <ol className="space-y-4">
              {shipment.events.map((e) => (
                <li key={e.id} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className="h-2 w-2 rounded-full bg-red-600"></div>
                    <div className="mt-1 h-full w-px bg-zinc-200"></div>
                  </div>
                  <div className="flex-1 pb-4">
                    <div className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                      {new Date(e.occurredAt).toLocaleString()}
                    </div>
                    <div className="mt-1 text-sm font-semibold">
                      {STATUS_LABEL[e.status] ?? e.status}
                      {e.location ? (
                        <span className="ml-2 text-zinc-500">
                          · {e.location}
                        </span>
                      ) : null}
                    </div>
                    <div className="mt-1 text-sm text-zinc-700">
                      {e.description}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>

        <div className="mt-8 text-center text-xs text-zinc-400">
          Powered by Wasco Trading Company · www.wascotrading.com
        </div>
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[10px] font-semibold uppercase tracking-wide text-zinc-500">
        {label}
      </div>
      <div className="mt-0.5 text-sm font-medium text-zinc-900">{value}</div>
    </div>
  );
}
