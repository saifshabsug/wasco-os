import "server-only";
import { prisma } from "../db";
import type { CostCategory, OrderCostRecord } from "../costs-shared";

export {
  COST_CATEGORIES,
  COST_LABEL,
  type CostCategory,
  type OrderCostRecord,
} from "../costs-shared";

export async function listOrderCosts(documentId: string) {
  const rows = await prisma.orderCost.findMany({
    where: { documentId },
    orderBy: { incurredAt: "asc" },
    include: { supplier: { select: { name: true } } },
  });
  return rows.map<OrderCostRecord>((r) => ({
    id: r.id,
    documentId: r.documentId,
    category: r.category as CostCategory,
    description: r.description,
    amount: r.amount,
    currency: r.currency,
    supplierId: r.supplierId,
    supplierName: r.supplier?.name ?? null,
    incurredAt: r.incurredAt,
    notes: r.notes,
  }));
}

export type SaveOrderCostInput = {
  id?: string;
  documentId: string;
  category: CostCategory;
  description?: string;
  amount: number;
  currency?: string;
  supplierId?: string;
  incurredAt?: Date;
  notes?: string;
};

export async function saveOrderCost(input: SaveOrderCostInput) {
  const data = {
    documentId: input.documentId,
    category: input.category,
    description: input.description ?? null,
    amount: input.amount,
    currency: input.currency ?? "USD",
    supplierId: input.supplierId || null,
    incurredAt: input.incurredAt ?? new Date(),
    notes: input.notes ?? null,
  };
  if (input.id) {
    await prisma.orderCost.update({ where: { id: input.id }, data });
    return input.id;
  }
  const created = await prisma.orderCost.create({ data });
  return created.id;
}

export async function deleteOrderCost(id: string) {
  await prisma.orderCost.delete({ where: { id } });
}

export type OrderPnl = {
  documentId: string;
  revenue: number;
  costs: number;
  profit: number;
  margin: number; // 0-100
};

export async function orderPnl(documentId: string): Promise<OrderPnl> {
  const [doc, costs] = await Promise.all([
    prisma.document.findUnique({ where: { id: documentId } }),
    prisma.orderCost.aggregate({
      where: { documentId },
      _sum: { amount: true },
    }),
  ]);
  const revenue = doc?.totalAmount ?? 0;
  const totalCosts = costs._sum.amount ?? 0;
  const profit = revenue - totalCosts;
  const margin = revenue > 0 ? (profit / revenue) * 100 : 0;
  return {
    documentId,
    revenue,
    costs: totalCosts,
    profit,
    margin,
  };
}

export async function pnlByDocIds(documentIds: string[]) {
  if (documentIds.length === 0) return new Map<string, OrderPnl>();
  const grouped = await prisma.orderCost.groupBy({
    by: ["documentId"],
    where: { documentId: { in: documentIds } },
    _sum: { amount: true },
  });
  const costsMap = new Map(
    grouped.map((g) => [g.documentId, g._sum.amount ?? 0])
  );
  const docs = await prisma.document.findMany({
    where: { id: { in: documentIds } },
    select: { id: true, totalAmount: true },
  });
  const out = new Map<string, OrderPnl>();
  for (const d of docs) {
    const costs = costsMap.get(d.id) ?? 0;
    const profit = d.totalAmount - costs;
    out.set(d.id, {
      documentId: d.id,
      revenue: d.totalAmount,
      costs,
      profit,
      margin: d.totalAmount > 0 ? (profit / d.totalAmount) * 100 : 0,
    });
  }
  return out;
}
