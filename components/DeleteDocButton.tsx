"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteDocumentAction } from "@/app/actions";

export function DeleteDocButton({ id }: { id: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        if (!confirm("Delete this document permanently?")) return;
        startTransition(async () => {
          await deleteDocumentAction(id);
          router.push("/documents");
          router.refresh();
        });
      }}
      className="flex items-center gap-2 rounded-md border border-red-200 bg-white px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-60"
    >
      <Trash2 size={14} /> {pending ? "Deleting…" : "Delete"}
    </button>
  );
}
