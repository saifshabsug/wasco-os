import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { ChatImportForm } from "@/components/ChatImportForm";
import { ChatSearchBox } from "@/components/ChatSearchBox";
import { listChatArchives } from "@/lib/data/chats";
import { listSuppliers } from "@/lib/data/suppliers";
import { aiEnabled } from "@/lib/ai/claude";

function formatDate(d: Date) {
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit",
  });
}

export default async function ChatsPage() {
  const [archives, suppliers] = await Promise.all([
    listChatArchives(),
    listSuppliers(),
  ]);

  return (
    <div>
      <PageHeader
        title="Chat Archives"
        description="Import supplier chat logs and let Claude search + extract deals across all of them."
      />
      <div className="space-y-6 px-8 py-6">
        <ChatSearchBox aiEnabled={aiEnabled()} />

        <section className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
          <div className="border-b border-zinc-200 px-5 py-3">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
              Archives ({archives.length})
            </h2>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 text-left text-xs uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Source</th>
                <th className="px-4 py-3">Supplier</th>
                <th className="px-4 py-3">Imported</th>
                <th className="px-4 py-3 text-right">Lines</th>
                <th className="px-4 py-3">Analyzed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {archives.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-zinc-500"
                  >
                    No chat archives yet. Import one below.
                  </td>
                </tr>
              ) : (
                archives.map((a) => (
                  <tr key={a.id} className="hover:bg-zinc-50">
                    <td className="px-4 py-3">
                      <Link
                        href={`/chats/${a.id}`}
                        className="font-medium text-red-700 hover:underline"
                      >
                        {a.title}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-zinc-600">
                      {a.source}
                    </td>
                    <td className="px-4 py-3 text-zinc-600">
                      {a.supplierName ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-zinc-600">
                      {formatDate(a.importedAt)}
                    </td>
                    <td className="px-4 py-3 text-right text-zinc-600">
                      {a.messageCount}
                    </td>
                    <td className="px-4 py-3">
                      {a.summary ? (
                        <span className="rounded bg-green-100 px-2 py-0.5 text-xs text-green-700">
                          yes
                        </span>
                      ) : (
                        <span className="rounded bg-zinc-100 px-2 py-0.5 text-xs text-zinc-500">
                          no
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </section>

        <ChatImportForm
          suppliers={suppliers.map((s) => ({ id: s.id, name: s.name }))}
        />
      </div>
    </div>
  );
}
