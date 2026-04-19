import "server-only";
import { prisma } from "../db";

export type Metric = {
  label: string;
  value: string;
  emphasis?: boolean;
};

export type CaseStudyRecord = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  summary: string;
  fullContent: string;
  heroImageUrl: string | null;
  clientName: string | null;
  country: string | null;
  productCategory: string | null;
  metrics: Metric[];
  tags: string[];
  published: boolean;
  publishedAt: Date | null;
  language: string;
  createdAt: Date;
  updatedAt: Date;
};

function deserialize(row: {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  summary: string;
  fullContent: string;
  heroImageUrl: string | null;
  clientName: string | null;
  country: string | null;
  productCategory: string | null;
  metrics: string;
  tags: string;
  published: boolean;
  publishedAt: Date | null;
  language: string;
  createdAt: Date;
  updatedAt: Date;
}): CaseStudyRecord {
  return {
    ...row,
    metrics: JSON.parse(row.metrics || "[]"),
    tags: JSON.parse(row.tags || "[]"),
  };
}

export async function listCaseStudies(opts?: {
  publishedOnly?: boolean;
  language?: string;
}) {
  const where: Record<string, unknown> = {};
  if (opts?.publishedOnly) where.published = true;
  if (opts?.language) where.language = opts.language;
  const rows = await prisma.caseStudy.findMany({
    where,
    orderBy: [
      { publishedAt: "desc" },
      { createdAt: "desc" },
    ],
  });
  return rows.map(deserialize);
}

export async function getCaseStudyBySlug(slug: string) {
  const row = await prisma.caseStudy.findUnique({ where: { slug } });
  return row ? deserialize(row) : null;
}

export async function getCaseStudy(id: string) {
  const row = await prisma.caseStudy.findUnique({ where: { id } });
  return row ? deserialize(row) : null;
}

export type SaveCaseStudyInput = {
  id?: string;
  slug: string;
  title: string;
  subtitle?: string;
  summary: string;
  fullContent: string;
  heroImageUrl?: string;
  clientName?: string;
  country?: string;
  productCategory?: string;
  metrics?: Metric[];
  tags?: string[];
  published?: boolean;
  language?: string;
};

export async function saveCaseStudy(input: SaveCaseStudyInput) {
  const data = {
    slug: input.slug,
    title: input.title,
    subtitle: input.subtitle || null,
    summary: input.summary,
    fullContent: input.fullContent,
    heroImageUrl: input.heroImageUrl || null,
    clientName: input.clientName || null,
    country: input.country || null,
    productCategory: input.productCategory || null,
    metrics: JSON.stringify(input.metrics ?? []),
    tags: JSON.stringify(input.tags ?? []),
    published: input.published ?? false,
    publishedAt: input.published ? new Date() : null,
    language: input.language ?? "en",
  };
  if (input.id) {
    await prisma.caseStudy.update({ where: { id: input.id }, data });
    return input.id;
  }
  const created = await prisma.caseStudy.create({ data });
  return created.id;
}

export async function deleteCaseStudy(id: string) {
  await prisma.caseStudy.delete({ where: { id } });
}
