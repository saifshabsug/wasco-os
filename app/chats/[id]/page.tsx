import { notFound } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import { ChatArchiveView } from "@/components/ChatArchiveView";
import { getChatArchive } from "@/lib/data/chats";
import { aiEnabled } from "@/lib/ai/claude";
import type { ChatExtraction } from "@/lib/ai/chats";

export default async function ChatArchivePage(
  props: PageProps<"/chats/[id]">
) {
  const { id } = await props.params;
  const archive = await getChatArchive(id);
  if (!archive) notFound();

  const extraction: ChatExtraction | null = archive.extractedJson
    ? (JSON.parse(archive.extractedJson) as ChatExtraction)
    : null;

  return (
    <div>
      <PageHeader
        title={archive.title}
        description={`${archive.source} · ${archive.supplierName ?? "no supplier linked"} · ${archive.messageCount} lines`}
      />
      <div className="space-y-6 px-8 py-6">
        <ChatArchiveView
          archiveId={archive.id}
          aiEnabled={aiEnabled()}
          initialExtraction={extraction}
        />
        <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500">
            Raw content
          </h2>
          <pre className="max-h-[500px] overflow-auto whitespace-pre-wrap rounded bg-zinc-50 p-3 font-mono text-xs text-zinc-700">
            {archive.rawContent}
          </pre>
        </section>
      </div>
    </div>
  );
}
