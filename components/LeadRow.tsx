"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, Trash2, Loader2 } from "lucide-react";
import {
  deleteLeadAction,
  scoreLeadAction,
  setLeadStatusAction,
} from "@/app/actions";

const STATUS_STYLE: Record<string, string> = {
  new: "bg-blue-100 text-blue-800",
  contacted: "bg-amber-100 text-amber-800",
  qualified: "bg-green-100 text-green-800",
  won: "bg-green-200 text-green-900",
  lost: "bg-zinc-200 text-zinc-600",
};

export function LeadRow({
  lead,
  aiEnabled,
}: {
  lead: {
    id: string;
    name: string;
    company: string | null;
    country: string | null;
    role: string | null;
    email: string | null;
    phone: string | null;
    source: string;
    status: string;
    productInterest: string | null;
    message: string | null;
    aiScore: number | null;
    aiSummary: string | null;
    createdAt: Date;
  };
  aiEnabled: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function updateStatus(status: string) {
    startTransition(async () => {
      await setLeadStatusAction(lead.id, status);
      router.refresh();
    });
  }

  function score() {
    startTransition(async () => {
      await scoreLeadAction(lead.id);
      router.refresh();
    });
  }

  function remove() {
    if (!confirm("Delete this lead?")) return;
    startTransition(async () => {
      await deleteLeadAction(lead.id);
      router.refresh();
    });
  }

  return (
    <tr className="hover:bg-zinc-50">
      <td className="px-4 py-3">
        <div className="text-sm font-semibold">{lead.name}</div>
        {lead.company || lead.role ? (
          <div className="mt-0.5 text-xs text-zinc-500">
            {[lead.role, lead.company].filter(Boolean).join(" · ")}
          </div>
        ) : null}
        {lead.email ? (
          <div className="mt-0.5 text-xs text-zinc-500">{lead.email}</div>
        ) : null}
      </td>
      <td className="px-4 py-3 text-xs text-zinc-600">
        {lead.country ?? "—"}
      </td>
      <td className="px-4 py-3">
        <span className="rounded bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-700">
          {lead.source}
        </span>
      </td>
      <td className="px-4 py-3 text-xs text-zinc-700">
        {lead.productInterest ??
          (lead.message ? lead.message.slice(0, 80) + "…" : "—")}
      </td>
      <td className="px-4 py-3">
        {lead.aiScore != null ? (
          <div>
            <div
              className={`rounded px-2 py-0.5 text-xs font-semibold ${lead.aiScore >= 70 ? "bg-red-100 text-red-700" : lead.aiScore >= 40 ? "bg-amber-100 text-amber-700" : "bg-zinc-100 text-zinc-600"}`}
            >
              {lead.aiScore}/100
            </div>
            {lead.aiSummary ? (
              <div
                className="mt-1 line-clamp-2 max-w-[240px] text-[11px] text-zinc-500"
                title={lead.aiSummary}
              >
                {lead.aiSummary}
              </div>
            ) : null}
          </div>
        ) : (
          <button
            type="button"
            onClick={score}
            disabled={!aiEnabled || pending}
            className="flex items-center gap-1 rounded border border-zinc-300 px-2 py-1 text-xs text-zinc-700 hover:bg-white disabled:opacity-60"
          >
            {pending ? (
              <Loader2 size={10} className="animate-spin" />
            ) : (
              <Sparkles size={10} />
            )}
            Score
          </button>
        )}
      </td>
      <td className="px-4 py-3">
        <select
          value={lead.status}
          onChange={(e) => updateStatus(e.target.value)}
          disabled={pending}
          className={`rounded border-none px-2 py-0.5 text-xs font-medium ${STATUS_STYLE[lead.status] ?? STATUS_STYLE.new}`}
        >
          <option value="new">new</option>
          <option value="contacted">contacted</option>
          <option value="qualified">qualified</option>
          <option value="won">won</option>
          <option value="lost">lost</option>
        </select>
      </td>
      <td className="px-4 py-3 text-xs text-zinc-500">
        {new Date(lead.createdAt).toLocaleDateString()}
      </td>
      <td className="px-4 py-3 text-right">
        <button
          type="button"
          onClick={remove}
          disabled={pending}
          className="rounded p-1 text-zinc-500 hover:bg-red-100 hover:text-red-700"
        >
          <Trash2 size={14} />
        </button>
      </td>
    </tr>
  );
}
