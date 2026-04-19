"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import {
  addShipmentEventAction,
  deleteShipmentEventAction,
} from "@/app/actions";
import type { ShipmentEventRecord } from "@/lib/data/shipments";

export function ShipmentEventsEditor({
  shipmentId,
  events,
}: {
  shipmentId: string;
  events: ShipmentEventRecord[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [occurredAt, setOccurredAt] = useState(
    new Date().toISOString().slice(0, 16)
  );
  const [status, setStatus] = useState("in_transit");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");

  function add() {
    if (!description.trim()) return;
    startTransition(async () => {
      await addShipmentEventAction({
        shipmentId,
        occurredAt: new Date(occurredAt),
        status,
        location: location || undefined,
        description,
      });
      setDescription("");
      setLocation("");
      setOpen(false);
      router.refresh();
    });
  }

  function remove(id: string) {
    if (!confirm("Delete this event?")) return;
    startTransition(async () => {
      await deleteShipmentEventAction(id, shipmentId);
      router.refresh();
    });
  }

  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Tracking events</h2>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="flex items-center gap-1 rounded-md border border-zinc-300 px-3 py-1.5 text-sm hover:bg-zinc-50"
        >
          <Plus size={14} /> {open ? "Cancel" : "Add event"}
        </button>
      </div>

      {open ? (
        <div className="mb-4 rounded-lg border border-zinc-200 bg-zinc-50 p-3">
          <div className="grid grid-cols-4 gap-2">
            <label className="text-xs">
              <span className="mb-1 block font-medium">When</span>
              <input
                type="datetime-local"
                value={occurredAt}
                onChange={(e) => setOccurredAt(e.target.value)}
                className="w-full rounded border border-zinc-300 px-2 py-1.5 text-sm"
              />
            </label>
            <label className="text-xs">
              <span className="mb-1 block font-medium">Status</span>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded border border-zinc-300 px-2 py-1.5 text-sm"
              >
                <option value="created">Created</option>
                <option value="picked_up">Picked up</option>
                <option value="in_transit">In transit</option>
                <option value="customs">At customs</option>
                <option value="delivered">Delivered</option>
                <option value="exception">Exception</option>
              </select>
            </label>
            <label className="col-span-2 text-xs">
              <span className="mb-1 block font-medium">Location</span>
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Port of Shanghai"
                className="w-full rounded border border-zinc-300 px-2 py-1.5 text-sm"
              />
            </label>
            <label className="col-span-4 text-xs">
              <span className="mb-1 block font-medium">Description</span>
              <input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Container loaded on vessel MSC GAIA"
                className="w-full rounded border border-zinc-300 px-2 py-1.5 text-sm"
              />
            </label>
          </div>
          <div className="mt-3 flex justify-end">
            <button
              type="button"
              onClick={add}
              disabled={pending}
              className="rounded-md bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
            >
              {pending ? "Saving…" : "Save event"}
            </button>
          </div>
        </div>
      ) : null}

      <div className="overflow-hidden rounded-lg border border-zinc-200">
        <table className="w-full text-xs">
          <thead className="bg-zinc-50 text-left uppercase tracking-wide text-zinc-500">
            <tr>
              <th className="px-3 py-2">When</th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2">Location</th>
              <th className="px-3 py-2">Description</th>
              <th className="px-3 py-2"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {events.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-3 py-6 text-center text-zinc-500">
                  No tracking events yet.
                </td>
              </tr>
            ) : (
              events.map((e) => (
                <tr key={e.id}>
                  <td className="px-3 py-2 text-zinc-500">
                    {new Date(e.occurredAt).toLocaleString()}
                  </td>
                  <td className="px-3 py-2">
                    <span className="rounded bg-zinc-100 px-2 py-0.5 text-xs font-medium">
                      {e.status}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-zinc-600">{e.location || "—"}</td>
                  <td className="px-3 py-2 text-zinc-800">{e.description}</td>
                  <td className="px-3 py-2">
                    <button
                      type="button"
                      onClick={() => remove(e.id)}
                      className="rounded p-1 text-zinc-500 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 size={12} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
