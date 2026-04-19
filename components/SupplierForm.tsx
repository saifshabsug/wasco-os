"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Save, Trash2 } from "lucide-react";
import {
  deleteSupplierAction,
  saveSupplierAction,
} from "@/app/actions";
import type { SupplierRecord } from "@/lib/data/suppliers";

const TRUST_OPTIONS: { value: string; label: string; color: string }[] = [
  { value: "trusted", label: "Trusted", color: "bg-green-100 text-green-800" },
  { value: "cautious", label: "Cautious", color: "bg-amber-100 text-amber-800" },
  { value: "unknown", label: "Unknown", color: "bg-zinc-100 text-zinc-600" },
  { value: "blocked", label: "Blocked", color: "bg-red-100 text-red-700" },
];

export function SupplierForm({ initial }: { initial?: SupplierRecord }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [name, setName] = useState(initial?.name ?? "");
  const [city, setCity] = useState(initial?.city ?? "");
  const [country, setCountry] = useState(initial?.country ?? "China");
  const [wechatId, setWechatId] = useState(initial?.wechatId ?? "");
  const [whatsapp, setWhatsapp] = useState(initial?.whatsapp ?? "");
  const [email, setEmail] = useState(initial?.email ?? "");
  const [specialties, setSpecialties] = useState(
    (initial?.specialties ?? []).join(", ")
  );
  const [riskScore, setRiskScore] = useState<number | "">(
    initial?.riskScore ?? ""
  );
  const [trustLevel, setTrustLevel] = useState(initial?.trustLevel ?? "unknown");
  const [notes, setNotes] = useState(initial?.notes ?? "");

  function save() {
    if (!name.trim()) {
      alert("Name is required.");
      return;
    }
    startTransition(async () => {
      const { id } = await saveSupplierAction({
        id: initial?.id,
        name,
        city: city || undefined,
        country,
        wechatId: wechatId || undefined,
        whatsapp: whatsapp || undefined,
        email: email || undefined,
        specialties: specialties
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        riskScore: riskScore === "" ? undefined : Number(riskScore),
        trustLevel,
        notes: notes || undefined,
      });
      router.push(`/suppliers/${id}`);
      router.refresh();
    });
  }

  function remove() {
    if (!initial) return;
    if (!confirm(`Delete ${initial.name}?`)) return;
    startTransition(async () => {
      await deleteSupplierAction(initial.id);
      router.push("/suppliers");
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold">Supplier info</h2>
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
            <span className="mb-1 block font-medium">City</span>
            <input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Dongguan"
              className="w-full rounded-md border border-zinc-300 px-3 py-2"
            />
          </label>
          <label className="text-sm">
            <span className="mb-1 block font-medium">Country</span>
            <input
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full rounded-md border border-zinc-300 px-3 py-2"
            />
          </label>
          <label className="text-sm">
            <span className="mb-1 block font-medium">WeChat ID</span>
            <input
              value={wechatId}
              onChange={(e) => setWechatId(e.target.value)}
              placeholder="wx-handle"
              className="w-full rounded-md border border-zinc-300 px-3 py-2"
            />
          </label>
          <label className="text-sm">
            <span className="mb-1 block font-medium">WhatsApp</span>
            <input
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="+86 ..."
              className="w-full rounded-md border border-zinc-300 px-3 py-2"
            />
          </label>
          <label className="text-sm col-span-2">
            <span className="mb-1 block font-medium">Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-md border border-zinc-300 px-3 py-2"
            />
          </label>
          <label className="text-sm col-span-2">
            <span className="mb-1 block font-medium">
              Specialties (comma-separated item codes / categories)
            </span>
            <input
              value={specialties}
              onChange={(e) => setSpecialties(e.target.value)}
              placeholder="03030474 | 950, 03060467 | 908"
              className="w-full rounded-md border border-zinc-300 px-3 py-2 font-mono text-xs"
            />
          </label>
          <label className="text-sm">
            <span className="mb-1 block font-medium">
              Risk Score (0-100)
            </span>
            <input
              type="number"
              min={0}
              max={100}
              value={riskScore}
              onChange={(e) =>
                setRiskScore(
                  e.target.value === "" ? "" : Number(e.target.value)
                )
              }
              className="w-full rounded-md border border-zinc-300 px-3 py-2"
            />
          </label>
          <label className="text-sm">
            <span className="mb-1 block font-medium">Trust Level</span>
            <select
              value={trustLevel}
              onChange={(e) => setTrustLevel(e.target.value)}
              className="w-full rounded-md border border-zinc-300 px-3 py-2"
            >
              {TRUST_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm col-span-2">
            <span className="mb-1 block font-medium">Notes</span>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={4}
              className="w-full rounded-md border border-zinc-300 px-3 py-2"
            />
          </label>
        </div>
      </section>

      <div className="sticky bottom-4 z-10 flex items-center gap-3 rounded-xl border border-zinc-200 bg-white p-4 shadow-lg">
        <button
          type="button"
          onClick={save}
          disabled={pending}
          className="flex items-center gap-2 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
        >
          <Save size={16} /> {pending ? "Saving…" : initial ? "Update" : "Create supplier"}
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
