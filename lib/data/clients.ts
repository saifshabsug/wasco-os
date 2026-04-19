import "server-only";
import { prisma } from "../db";

export type ClientRecord = {
  id: string;
  name: string;
  countryCode: string;
  addresses: { label: string; lines: string[] }[];
  phones: string[];
  contacts: { name: string; role?: string }[];
  paymentTermsDays: number;
  creditDays: number;
  notes?: string | null;
};

function deserializeClient(row: {
  id: string;
  name: string;
  countryCode: string;
  addresses: string;
  phones: string;
  contacts: string;
  paymentTermsDays: number;
  creditDays: number;
  notes: string | null;
}): ClientRecord {
  return {
    id: row.id,
    name: row.name,
    countryCode: row.countryCode,
    addresses: JSON.parse(row.addresses || "[]"),
    phones: JSON.parse(row.phones || "[]"),
    contacts: JSON.parse(row.contacts || "[]"),
    paymentTermsDays: row.paymentTermsDays,
    creditDays: row.creditDays,
    notes: row.notes,
  };
}

export async function listClients(): Promise<ClientRecord[]> {
  const rows = await prisma.client.findMany({
    orderBy: { name: "asc" },
  });
  return rows.map(deserializeClient);
}

export async function getClient(id: string): Promise<ClientRecord | null> {
  const row = await prisma.client.findUnique({ where: { id } });
  return row ? deserializeClient(row) : null;
}

export type SaveClientInput = {
  id?: string;
  name: string;
  countryCode: string;
  addresses: { label: string; lines: string[] }[];
  phones: string[];
  contacts: { name: string; role?: string }[];
  paymentTermsDays?: number;
  creditDays?: number;
  notes?: string;
};

export async function saveClient(input: SaveClientInput) {
  const data = {
    name: input.name,
    countryCode: input.countryCode,
    addresses: JSON.stringify(input.addresses),
    phones: JSON.stringify(input.phones),
    contacts: JSON.stringify(input.contacts),
    paymentTermsDays: input.paymentTermsDays ?? 0,
    creditDays: input.creditDays ?? 0,
    notes: input.notes ?? null,
  };
  if (input.id) {
    await prisma.client.update({ where: { id: input.id }, data });
    return input.id;
  }
  const created = await prisma.client.create({ data });
  return created.id;
}

export async function deleteClient(id: string) {
  await prisma.client.delete({ where: { id } });
}
