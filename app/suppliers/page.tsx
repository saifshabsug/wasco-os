import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { listSuppliers } from "@/lib/data/suppliers";
import { Plus } from "lucide-react";

const TRUST_STYLE: Record<string, string> = {
  trusted: "bg-green-100 text-green-800",
  cautious: "bg-amber-100 text-amber-800",
  unknown: "bg-zinc-100 text-zinc-600",
  blocked: "bg-red-100 text-red-700",
};

export default async function SuppliersPage() {
  const suppliers = await listSuppliers();

  return (
    <div>
      <PageHeader
        title="Suppliers"
        description="Chinese suppliers & factories you source from."
        action={
          <Link
            href="/suppliers/new"
            className="flex items-center gap-2 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
            <Plus size={16} /> New Supplier
          </Link>
        }
      />
      <div className="px-8 py-6">
        <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 text-left text-xs uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">WeChat</th>
                <th className="px-4 py-3">Specialties</th>
                <th className="px-4 py-3">Trust</th>
                <th className="px-4 py-3 text-right">Risk</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {suppliers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-zinc-500">
                    No suppliers yet.
                  </td>
                </tr>
              ) : (
                suppliers.map((s) => (
                  <tr key={s.id} className="hover:bg-zinc-50">
                    <td className="px-4 py-3">
                      <Link
                        href={`/suppliers/${s.id}`}
                        className="font-medium text-red-700 hover:underline"
                      >
                        {s.name}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-zinc-600">
                      {[s.city, s.country].filter(Boolean).join(", ")}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-zinc-600">
                      {s.wechatId || "—"}
                    </td>
                    <td className="px-4 py-3 text-zinc-600">
                      {s.specialties.length
                        ? s.specialties.slice(0, 2).join(", ") +
                          (s.specialties.length > 2
                            ? ` +${s.specialties.length - 2}`
                            : "")
                        : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded px-2 py-0.5 text-xs font-medium ${
                          TRUST_STYLE[s.trustLevel] ?? TRUST_STYLE.unknown
                        }`}
                      >
                        {s.trustLevel}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-zinc-600">
                      {s.riskScore ?? "—"}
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
