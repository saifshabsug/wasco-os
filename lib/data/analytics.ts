import "server-only";
import { prisma } from "../db";

export type MonthlyRevenue = {
  month: string; // YYYY-MM
  revenue: number;
  documents: number;
};

export async function monthlyRevenue(monthsBack = 12): Promise<MonthlyRevenue[]> {
  const from = new Date();
  from.setMonth(from.getMonth() - monthsBack + 1);
  from.setDate(1);
  from.setHours(0, 0, 0, 0);

  const docs = await prisma.document.findMany({
    where: {
      docType: { in: ["NV", "CI"] },
      docDate: { gte: from },
    },
    select: { docDate: true, totalAmount: true },
  });

  const buckets = new Map<string, { revenue: number; documents: number }>();
  for (let i = 0; i < monthsBack; i++) {
    const d = new Date(from);
    d.setMonth(d.getMonth() + i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    buckets.set(key, { revenue: 0, documents: 0 });
  }
  for (const d of docs) {
    const key = `${d.docDate.getFullYear()}-${String(d.docDate.getMonth() + 1).padStart(2, "0")}`;
    const cur = buckets.get(key);
    if (cur) {
      cur.revenue += d.totalAmount;
      cur.documents += 1;
    }
  }
  return Array.from(buckets.entries()).map(([month, v]) => ({ month, ...v }));
}

export type ClientLtv = {
  clientId: string;
  clientName: string;
  lifetimeValue: number;
  documents: number;
  lastOrderAt: Date | null;
};

export async function clientLtv(top = 15): Promise<ClientLtv[]> {
  const rows = await prisma.client.findMany({
    include: {
      documents: {
        select: { totalAmount: true, docDate: true },
      },
    },
  });
  const data = rows.map<ClientLtv>((c) => {
    const lifetimeValue = c.documents.reduce((s, d) => s + d.totalAmount, 0);
    const lastOrderAt = c.documents.length
      ? c.documents.reduce<Date>(
          (acc, d) => (d.docDate > acc ? d.docDate : acc),
          new Date(0)
        )
      : null;
    return {
      clientId: c.id,
      clientName: c.name,
      lifetimeValue,
      documents: c.documents.length,
      lastOrderAt,
    };
  });
  return data
    .sort((a, b) => b.lifetimeValue - a.lifetimeValue)
    .slice(0, top);
}

export type SupplierPerformance = {
  supplierId: string;
  supplierName: string;
  documents: number;
  totalSpend: number;
  riskScore: number | null;
  trustLevel: string;
};

export async function supplierPerformance(): Promise<SupplierPerformance[]> {
  const suppliers = await prisma.supplier.findMany({
    include: {
      orderCosts: { select: { amount: true, documentId: true } },
    },
  });
  return suppliers
    .map<SupplierPerformance>((s) => {
      const totalSpend = s.orderCosts.reduce((sum, c) => sum + c.amount, 0);
      const docSet = new Set(s.orderCosts.map((c) => c.documentId));
      return {
        supplierId: s.id,
        supplierName: s.name,
        documents: docSet.size,
        totalSpend,
        riskScore: s.riskScore,
        trustLevel: s.trustLevel,
      };
    })
    .sort((a, b) => b.totalSpend - a.totalSpend);
}

export type DocTypeBreakdown = { docType: string; count: number };
export async function docTypeBreakdown(): Promise<DocTypeBreakdown[]> {
  const rows = await prisma.document.groupBy({
    by: ["docType"],
    _count: true,
  });
  return rows.map((r) => ({ docType: r.docType, count: r._count }));
}
