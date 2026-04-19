import "server-only";
import { prisma } from "../db";

export type LeadRecord = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  company: string | null;
  country: string | null;
  role: string | null;
  subject: string | null;
  message: string | null;
  source: string;
  status: string;
  productInterest: string | null;
  budgetHint: string | null;
  timeline: string | null;
  notes: string | null;
  aiScore: number | null;
  aiSummary: string | null;
  createdAt: Date;
};

export async function listLeads(filter?: { status?: string }) {
  const where: Record<string, unknown> = {};
  if (filter?.status) where.status = filter.status;
  const rows = await prisma.lead.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });
  return rows as LeadRecord[];
}

export async function getLead(id: string) {
  return prisma.lead.findUnique({ where: { id } });
}

export type SaveLeadInput = {
  id?: string;
  name: string;
  email?: string;
  phone?: string;
  company?: string;
  country?: string;
  role?: string;
  subject?: string;
  message?: string;
  source: string;
  status?: string;
  productInterest?: string;
  budgetHint?: string;
  timeline?: string;
  notes?: string;
};

export async function saveLead(input: SaveLeadInput) {
  const data = {
    name: input.name,
    email: input.email || null,
    phone: input.phone || null,
    company: input.company || null,
    country: input.country || null,
    role: input.role || null,
    subject: input.subject || null,
    message: input.message || null,
    source: input.source,
    status: input.status ?? "new",
    productInterest: input.productInterest || null,
    budgetHint: input.budgetHint || null,
    timeline: input.timeline || null,
    notes: input.notes || null,
  };
  if (input.id) {
    await prisma.lead.update({ where: { id: input.id }, data });
    return input.id;
  }
  const created = await prisma.lead.create({ data });
  return created.id;
}

export async function setLeadStatus(id: string, status: string) {
  await prisma.lead.update({ where: { id }, data: { status } });
}

export async function updateLeadScore(
  id: string,
  aiScore: number,
  aiSummary: string
) {
  await prisma.lead.update({
    where: { id },
    data: { aiScore, aiSummary },
  });
}

export async function deleteLead(id: string) {
  await prisma.lead.delete({ where: { id } });
}
