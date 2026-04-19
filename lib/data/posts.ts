import "server-only";
import { prisma } from "../db";

export type ContentPostRecord = {
  id: string;
  platform: string;
  language: string;
  subject: string | null;
  content: string;
  status: string;
  scheduledAt: Date | null;
  publishedAt: Date | null;
  generatedByAi: boolean;
  relatedCaseStudyId: string | null;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
};

function deserialize(row: {
  id: string;
  platform: string;
  language: string;
  subject: string | null;
  content: string;
  status: string;
  scheduledAt: Date | null;
  publishedAt: Date | null;
  generatedByAi: boolean;
  relatedCaseStudyId: string | null;
  tags: string;
  createdAt: Date;
  updatedAt: Date;
}): ContentPostRecord {
  return { ...row, tags: JSON.parse(row.tags || "[]") };
}

export async function listPosts(filter?: { platform?: string; status?: string }) {
  const where: Record<string, unknown> = {};
  if (filter?.platform) where.platform = filter.platform;
  if (filter?.status) where.status = filter.status;
  const rows = await prisma.contentPost.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });
  return rows.map(deserialize);
}

export async function getPost(id: string) {
  const row = await prisma.contentPost.findUnique({ where: { id } });
  return row ? deserialize(row) : null;
}

export type SavePostInput = {
  id?: string;
  platform: string;
  language?: string;
  subject?: string;
  content: string;
  status?: string;
  scheduledAt?: Date;
  generatedByAi?: boolean;
  relatedCaseStudyId?: string;
  tags?: string[];
};

export async function savePost(input: SavePostInput) {
  const data = {
    platform: input.platform,
    language: input.language ?? "en",
    subject: input.subject || null,
    content: input.content,
    status: input.status ?? "draft",
    scheduledAt: input.scheduledAt ?? null,
    generatedByAi: input.generatedByAi ?? false,
    relatedCaseStudyId: input.relatedCaseStudyId || null,
    tags: JSON.stringify(input.tags ?? []),
  };
  if (input.id) {
    await prisma.contentPost.update({ where: { id: input.id }, data });
    return input.id;
  }
  const created = await prisma.contentPost.create({ data });
  return created.id;
}

export async function deletePost(id: string) {
  await prisma.contentPost.delete({ where: { id } });
}

export async function setPostStatus(id: string, status: string) {
  const data: Record<string, unknown> = { status };
  if (status === "published") data.publishedAt = new Date();
  await prisma.contentPost.update({ where: { id }, data });
}
