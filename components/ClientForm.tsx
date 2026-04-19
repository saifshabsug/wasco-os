"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Save, Trash2 } from "lucide-react";
import {
  deleteClientAction,
  saveClientAction,
} from "@/app/actions";
import { COUNTRY_CODES } from "@/lib/constants";
import type { ClientRecord } from "@/lib/data/clients";

type Props = {
  initial?: ClientRecord;
};

export function ClientForm({ initial }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [name, setName] = useState(initial?.name ?? "");
  const [countryCode, setCountryCode] = useState(initial?.countryCode ?? "KW");
  const [addresses, setAddresses] = useState(
    initial?.addresses ?? [{ label: "Main", lines: [""] }]
  );
  const [phones, setPhones] = useState<string[]>(
    initial?.phones?.length ? initial.phones : [""]
  );
  const [contacts, setContacts] = useState(
    initial?.contacts?.length
      ? initial.contacts
      : [{ name: "", role: "" as string | undefined }]
  );
  const [creditDays, setCreditDays] = useState(initial?.creditDays ?? 0);
  const [paymentTermsDays, setPaymentTermsDays] = useState(
    initial?.paymentTermsDays ?? 0
  );
  const [notes, setNotes] = useState(initial?.notes ?? "");

  function save() {
    if (!name.trim()) {
      alert("Name is required.");
      return;
    }
    startTransition(async () => {
      const { id } = await saveClientAction({
        id: initial?.id,
        name,
        countryCode,
        addresses: addresses.map((a) => ({
          label: a.label,
          lines: a.lines.filter((l) => l.trim()),
        })),
        phones: phones.filter((p) => p.trim()),
        contacts: contacts.filter((c) => c.name.trim()),
        creditDays,
        paymentTermsDays,
        notes: notes || undefined,
      });
      router.push(`/clients/${id}`);
      router.refresh();
    });
  }

  function remove() {
    if (!initial) return;
    if (!confirm(`Delete ${initial.name}?`)) return;
    startTransition(async () => {
      await deleteClientAction(initial.id);
      router.push("/clients");
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold">Basic info</h2>
        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm col-span-2">
            <span className="mb-1 block font-medium">Name</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-md border border-zinc-300 px-3 py-2"
            />
          </label>
          <label className="text-sm">
            <span className="mb-1 block font-medium">Country</span>
            <select
              value={countryCode}
              onChange={(e) => setCountryCode(e.target.value)}
              className="w-full rounded-md border border-zinc-300 px-3 py-2"
            >
              {COUNTRY_CODES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} — {c.name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            <span className="mb-1 block font-medium">Credit Days</span>
            <input
              type="number"
              value={creditDays}
              onChange={(e) => setCreditDays(Number(e.target.value))}
              className="w-full rounded-md border border-zinc-300 px-3 py-2"
            />
          </label>
          <label className="text-sm col-span-2">
            <span className="mb-1 block font-medium">Payment Terms (days)</span>
            <input
              type="number"
              value={paymentTermsDays}
              onChange={(e) => setPaymentTermsDays(Number(e.target.value))}
              className="w-full rounded-md border border-zinc-300 px-3 py-2"
            />
          </label>
          <label className="text-sm col-span-2">
            <span className="mb-1 block font-medium">Notes</span>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="w-full rounded-md border border-zinc-300 px-3 py-2"
            />
          </label>
        </div>
      </section>

      <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Addresses</h2>
          <button
            type="button"
            onClick={() =>
              setAddresses((a) => [...a, { label: "New", lines: [""] }])
            }
            className="flex items-center gap-1 rounded-md border border-zinc-300 px-3 py-1.5 text-sm hover:bg-zinc-50"
          >
            <Plus size={14} /> Add address
          </button>
        </div>
        <div className="space-y-3">
          {addresses.map((a, idx) => (
            <div key={idx} className="rounded-lg border border-zinc-200 p-3">
              <div className="mb-2 flex items-center justify-between">
                <input
                  value={a.label}
                  onChange={(e) =>
                    setAddresses((prev) =>
                      prev.map((x, i) =>
                        i === idx ? { ...x, label: e.target.value } : x
                      )
                    )
                  }
                  placeholder="Label (e.g. HQ, Factory)"
                  className="rounded border border-zinc-300 px-2 py-1 text-sm font-semibold"
                />
                <button
                  type="button"
                  onClick={() =>
                    setAddresses((prev) => prev.filter((_, i) => i !== idx))
                  }
                  className="rounded p-1 text-zinc-500 hover:bg-red-100 hover:text-red-700"
                  disabled={addresses.length === 1}
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <textarea
                value={a.lines.join("\n")}
                onChange={(e) =>
                  setAddresses((prev) =>
                    prev.map((x, i) =>
                      i === idx ? { ...x, lines: e.target.value.split("\n") } : x
                    )
                  )
                }
                rows={3}
                placeholder="Street, PO Box, City..."
                className="w-full rounded-md border border-zinc-300 px-3 py-2 font-mono text-sm"
              />
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Phones</h2>
          <button
            type="button"
            onClick={() => setPhones((p) => [...p, ""])}
            className="flex items-center gap-1 rounded-md border border-zinc-300 px-3 py-1.5 text-sm hover:bg-zinc-50"
          >
            <Plus size={14} /> Add phone
          </button>
        </div>
        <div className="space-y-2">
          {phones.map((p, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                value={p}
                onChange={(e) =>
                  setPhones((prev) =>
                    prev.map((x, i) => (i === idx ? e.target.value : x))
                  )
                }
                placeholder="+965 ..."
                className="flex-1 rounded-md border border-zinc-300 px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={() =>
                  setPhones((prev) => prev.filter((_, i) => i !== idx))
                }
                disabled={phones.length === 1}
                className="rounded p-1 text-zinc-500 hover:bg-red-100 hover:text-red-700"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Contacts</h2>
          <button
            type="button"
            onClick={() =>
              setContacts((prev) => [...prev, { name: "", role: "" }])
            }
            className="flex items-center gap-1 rounded-md border border-zinc-300 px-3 py-1.5 text-sm hover:bg-zinc-50"
          >
            <Plus size={14} /> Add contact
          </button>
        </div>
        <div className="space-y-2">
          {contacts.map((c, idx) => (
            <div key={idx} className="grid grid-cols-5 gap-2">
              <input
                value={c.name}
                onChange={(e) =>
                  setContacts((prev) =>
                    prev.map((x, i) =>
                      i === idx ? { ...x, name: e.target.value } : x
                    )
                  )
                }
                placeholder="Name"
                className="col-span-3 rounded-md border border-zinc-300 px-3 py-2 text-sm"
              />
              <input
                value={c.role ?? ""}
                onChange={(e) =>
                  setContacts((prev) =>
                    prev.map((x, i) =>
                      i === idx ? { ...x, role: e.target.value } : x
                    )
                  )
                }
                placeholder="Role"
                className="col-span-2 rounded-md border border-zinc-300 px-3 py-2 text-sm"
              />
            </div>
          ))}
        </div>
      </section>

      <div className="sticky bottom-4 z-10 flex items-center gap-3 rounded-xl border border-zinc-200 bg-white p-4 shadow-lg">
        <button
          type="button"
          onClick={save}
          disabled={pending}
          className="flex items-center gap-2 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
        >
          <Save size={16} /> {pending ? "Saving…" : initial ? "Update" : "Create client"}
        </button>
        {initial ? (
          <button
            type="button"
            onClick={remove}
            disabled={pending}
            className="flex items-center gap-2 rounded-md border border-red-200 bg-white px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-60"
          >
            <Trash2 size={14} /> Delete
          </button>
        ) : null}
      </div>
    </div>
  );
}
