import "server-only";
import { prisma } from "../db";

export type SupplierRecord = {
  id: string;
  name: string;
  city: string | null;
  country: string;
  wechatId: string | null;
  whatsapp: string | null;
  email: string | null;
  specialties: string[];
  riskScore: number | null;
  trustLevel: string;
  notes: string | null;
};

function deserialize(row: {
  id: string;
  name: string;
  city: string | null;
  country: string;
  wechatId: string | null;
  whatsapp: string | null;
  email: string | null;
  specialties: string;
  riskScore: number | null;
  trustLevel: string;
  notes: string | null;
}): SupplierRecord {
  return {
    id: row.id,
    name: row.name,
    city: row.city,
    country: row.country,
    wechatId: row.wechatId,
    whatsapp: row.whatsapp,
    email: row.email,
    specialties: JSON.parse(row.specialties || "[]"),
    riskScore: row.riskScore,
    trustLevel: row.trustLevel,
    notes: row.notes,
  };
}

export async function listSuppliers(): Promise<SupplierRecord[]> {
  const rows = await prisma.supplier.findMany({ orderBy: { name: "asc" } });
  return rows.map(deserialize);
}

export async function getSupplier(id: string): Promise<SupplierRecord | null> {
  const row = await prisma.supplier.findUnique({ where: { id } });
  return row ? deserialize(row) : null;
}

export type SaveSupplierInput = {
  id?: string;
  name: string;
  city?: string;
  country?: string;
  wechatId?: string;
  whatsapp?: string;
  email?: string;
  specialties?: string[];
  riskScore?: number;
  trustLevel?: string;
  notes?: string;
};

export async function saveSupplier(input: SaveSupplierInput) {
  const data = {
    name: input.name,
    city: input.city || null,
    country: input.country ?? "China",
    wechatId: input.wechatId || null,
    whatsapp: input.whatsapp || null,
    email: input.email || null,
    specialties: JSON.stringify(input.specialties ?? []),
    riskScore: input.riskScore ?? null,
    trustLevel: input.trustLevel ?? "unknown",
    notes: input.notes || null,
  };
  if (input.id) {
    await prisma.supplier.update({ where: { id: input.id }, data });
    return input.id;
  }
  const created = await prisma.supplier.create({ data });
  return created.id;
}

export async function deleteSupplier(id: string) {
  await prisma.supplier.delete({ where: { id } });
}
