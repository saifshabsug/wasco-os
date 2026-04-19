"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Save, Trash2 } from "lucide-react";
import {
  deleteShipmentAction,
  saveShipmentAction,
} from "@/app/actions";

type ClientOption = { id: string; name: string };
type DocOption = { id: string; docNumber: string };

export type ShipmentInitial = {
  id: string;
  clientId: string | null;
  documentId: string | null;
  trackingNumber: string | null;
  carrier: string | null;
  mode: string;
  status: string;
  originPort: string | null;
  destinationPort: string | null;
  etd: Date | null;
  eta: Date | null;
  actualDeparture: Date | null;
  actualArrival: Date | null;
  notes: string | null;
};

function isoDate(d: Date | null | undefined): string {
  return d ? new Date(d).toISOString().slice(0, 10) : "";
}

export function ShipmentForm({
  clients,
  docs,
  initial,
}: {
  clients: ClientOption[];
  docs: DocOption[];
  initial?: ShipmentInitial;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [clientId, setClientId] = useState(initial?.clientId ?? clients[0]?.id ?? "");
  const [documentId, setDocumentId] = useState(initial?.documentId ?? "");
  const [trackingNumber, setTrackingNumber] = useState(initial?.trackingNumber ?? "");
  const [carrier, setCarrier] = useState(initial?.carrier ?? "");
  const [mode, setMode] = useState(initial?.mode ?? "sea_lcl");
  const [status, setStatus] = useState(initial?.status ?? "created");
  const [originPort, setOriginPort] = useState(initial?.originPort ?? "");
  const [destinationPort, setDestinationPort] = useState(initial?.destinationPort ?? "");
  const [etd, setEtd] = useState(isoDate(initial?.etd));
  const [eta, setEta] = useState(isoDate(initial?.eta));
  const [notes, setNotes] = useState(initial?.notes ?? "");

  function submit() {
    startTransition(async () => {
      const { id } = await saveShipmentAction({
        id: initial?.id,
        clientId: clientId || undefined,
        documentId: documentId || undefined,
        trackingNumber: trackingNumber || undefined,
        carrier: carrier || undefined,
        mode,
        status,
        originPort: originPort || undefined,
        destinationPort: destinationPort || undefined,
        etd: etd ? new Date(etd) : undefined,
        eta: eta ? new Date(eta) : undefined,
        notes: notes || undefined,
      });
      router.push(`/shipments/${id}`);
      router.refresh();
    });
  }

  function remove() {
    if (!initial) return;
    if (!confirm("Delete this shipment?")) return;
    startTransition(async () => {
      await deleteShipmentAction(initial.id);
      router.push("/shipments");
      router.refresh();
    });
  }

  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold">Shipment details</h2>
      <div className="grid grid-cols-2 gap-3">
        <label className="text-sm">
          <span className="mb-1 block font-medium">Client</span>
          <select
            value={clientId}
            onChange={(e) => setClientId(e.target.value)}
            className="w-full rounded-md border border-zinc-300 px-3 py-2"
          >
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block font-medium">Document (optional)</span>
          <select
            value={documentId}
            onChange={(e) => setDocumentId(e.target.value)}
            className="w-full rounded-md border border-zinc-300 px-3 py-2"
          >
            <option value="">—</option>
            {docs.map((d) => (
              <option key={d.id} value={d.id}>
                {d.docNumber}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block font-medium">Carrier</span>
          <input
            value={carrier}
            onChange={(e) => setCarrier(e.target.value)}
            placeholder="DHL / FedEx / Maersk / COSCO"
            className="w-full rounded-md border border-zinc-300 px-3 py-2"
          />
        </label>
        <label className="text-sm">
          <span className="mb-1 block font-medium">Tracking #</span>
          <input
            value={trackingNumber}
            onChange={(e) => setTrackingNumber(e.target.value)}
            className="w-full rounded-md border border-zinc-300 px-3 py-2 font-mono"
          />
        </label>
        <label className="text-sm">
          <span className="mb-1 block font-medium">Mode</span>
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value)}
            className="w-full rounded-md border border-zinc-300 px-3 py-2"
          >
            <option value="sea_lcl">Sea (LCL)</option>
            <option value="sea_fcl">Sea (FCL)</option>
            <option value="air">Air</option>
            <option value="door_to_door">Door-to-door</option>
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block font-medium">Status</span>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full rounded-md border border-zinc-300 px-3 py-2"
          >
            <option value="created">Created</option>
            <option value="in_transit">In transit</option>
            <option value="customs">At customs</option>
            <option value="delivered">Delivered</option>
            <option value="exception">Exception</option>
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block font-medium">Origin port</span>
          <input
            value={originPort}
            onChange={(e) => setOriginPort(e.target.value)}
            placeholder="Shanghai / Ningbo / Shenzhen"
            className="w-full rounded-md border border-zinc-300 px-3 py-2"
          />
        </label>
        <label className="text-sm">
          <span className="mb-1 block font-medium">Destination port</span>
          <input
            value={destinationPort}
            onChange={(e) => setDestinationPort(e.target.value)}
            placeholder="Shuwaikh / Jebel Ali / Dammam"
            className="w-full rounded-md border border-zinc-300 px-3 py-2"
          />
        </label>
        <label className="text-sm">
          <span className="mb-1 block font-medium">ETD</span>
          <input
            type="date"
            value={etd}
            onChange={(e) => setEtd(e.target.value)}
            className="w-full rounded-md border border-zinc-300 px-3 py-2"
          />
        </label>
        <label className="text-sm">
          <span className="mb-1 block font-medium">ETA</span>
          <input
            type="date"
            value={eta}
            onChange={(e) => setEta(e.target.value)}
            className="w-full rounded-md border border-zinc-300 px-3 py-2"
          />
        </label>
        <label className="col-span-2 text-sm">
          <span className="mb-1 block font-medium">Notes</span>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className="w-full rounded-md border border-zinc-300 px-3 py-2"
          />
        </label>
      </div>
      <div className="mt-4 flex items-center gap-3">
        <button
          type="button"
          onClick={submit}
          disabled={pending}
          className="flex items-center gap-2 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
        >
          <Save size={14} /> {pending ? "Saving…" : initial ? "Update" : "Create shipment"}
        </button>
        {initial ? (
          <button
            type="button"
            onClick={remove}
            disabled={pending}
            className="flex items-center gap-2 rounded-md border border-red-200 bg-white px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
          >
            <Trash2 size={14} /> Delete
          </button>
        ) : null}
      </div>
    </section>
  );
}
