import "server-only";
import { prisma } from "../db";

export type ChatArchiveRecord = {
  id: string;
  supplierId: string | null;
  supplierName: string | null;
  title: string;
  source: string;
  rawContent: string;
  summary: string | null;
  extractedJson: string | null;
  messageCount: number;
  importedAt: Date;
};

export async function listChatArchives(): Promise<ChatArchiveRecord[]> {
  const rows = await prisma.chatArchive.findMany({
    orderBy: { importedAt: "desc" },
    include: { supplier: { select: { name: true } } },
  });
  return rows.map((r) => ({
    id: r.id,
    supplierId: r.supplierId,
    supplierName: r.supplier?.name ?? null,
    title: r.title,
    source: r.source,
    rawContent: r.rawContent,
    summary: r.summary,
    extractedJson: r.extractedJson,
    messageCount: r.messageCount,
    importedAt: r.importedAt,
  }));
}

export async function getChatArchive(id: string) {
  const r = await prisma.chatArchive.findUnique({
    where: { id },
    include: { supplier: { select: { name: true } } },
  });
  if (!r) return null;
  return {
    id: r.id,
    supplierId: r.supplierId,
    supplierName: r.supplier?.name ?? null,
    title: r.title,
    source: r.source,
    rawContent: r.rawContent,
    summary: r.summary,
    extractedJson: r.extractedJson,
    messageCount: r.messageCount,
    importedAt: r.importedAt,
  };
}

export type SaveChatInput = {
  id?: string;
  supplierId?: string;
  title: string;
  source?: string;
  rawContent: string;
  summary?: string;
  extractedJson?: string;
};

export async function saveChatArchive(input: SaveChatInput) {
  const messageCount = estimateMessages(input.rawContent);
  const data = {
    supplierId: input.supplierId || null,
    title: input.title,
    source: input.source ?? "wechat",
    rawContent: input.rawContent,
    summary: input.summary ?? null,
    extractedJson: input.extractedJson ?? null,
    messageCount,
  };
  if (input.id) {
    await prisma.chatArchive.update({ where: { id: input.id }, data });
    return input.id;
  }
  const created = await prisma.chatArchive.create({ data });
  return created.id;
}

export async function deleteChatArchive(id: string) {
  await prisma.chatArchive.delete({ where: { id } });
}

function estimateMessages(text: string): number {
  // Rough heuristic: count lines that look like messages (non-empty)
  return text.split("\n").filter((l) => l.trim().length > 0).length;
}
