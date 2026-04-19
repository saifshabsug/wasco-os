import "server-only";
import { prisma } from "../db";

export type PaymentRecord = {
  id: string;
  documentId: string | null;
  clientId: string | null;
  amount: number;
  currency: string;
  direction: "in" | "out";
  method: string;
  paidAt: Date;
  bankRef: string | null;
  notes: string | null;
  createdAt: Date;
  clientName?: string;
  docNumber?: string;
};

export async function listPayments() {
  const rows = await prisma.payment.findMany({
    orderBy: { paidAt: "desc" },
    include: {
      client: { select: { name: true } },
      document: { select: { docNumber: true } },
    },
  });
  return rows.map<PaymentRecord>((r) => ({
    id: r.id,
    documentId: r.documentId,
    clientId: r.clientId,
    amount: r.amount,
    currency: r.currency,
    direction: r.direction as "in" | "out",
    method: r.method,
    paidAt: r.paidAt,
    bankRef: r.bankRef,
    notes: r.notes,
    createdAt: r.createdAt,
    clientName: r.client?.name,
    docNumber: r.document?.docNumber,
  }));
}

export type SavePaymentInput = {
  id?: string;
  documentId?: string;
  clientId?: string;
  amount: number;
  currency?: string;
  direction: "in" | "out";
  method: string;
  paidAt: Date;
  bankRef?: string;
  notes?: string;
};

export async function savePayment(input: SavePaymentInput) {
  const data = {
    documentId: input.documentId || null,
    clientId: input.clientId || null,
    amount: input.amount,
    currency: input.currency ?? "USD",
    direction: input.direction,
    method: input.method,
    paidAt: input.paidAt,
    bankRef: input.bankRef || null,
    notes: input.notes || null,
  };
  if (input.id) {
    await prisma.payment.update({ where: { id: input.id }, data });
    return input.id;
  }
  const created = await prisma.payment.create({ data });
  return created.id;
}

export async function deletePayment(id: string) {
  await prisma.payment.delete({ where: { id } });
}

export type AgingBucket = "current" | "0_30" | "31_60" | "61_90" | "over_90";

export type AgingRow = {
  clientId: string;
  clientName: string;
  totalInvoiced: number;
  totalPaid: number;
  outstanding: number;
  buckets: Record<AgingBucket, number>;
};

function bucketFor(daysLate: number): AgingBucket {
  if (daysLate <= 0) return "current";
  if (daysLate <= 30) return "0_30";
  if (daysLate <= 60) return "31_60";
  if (daysLate <= 90) return "61_90";
  return "over_90";
}

export async function agingReport(asOf: Date = new Date()): Promise<AgingRow[]> {
  const clients = await prisma.client.findMany({
    include: {
      documents: {
        where: { docType: { in: ["NV", "CI"] } },
        include: { payments: true },
      },
      payments: true,
    },
  });

  const rows: AgingRow[] = [];
  for (const c of clients) {
    const totalInvoiced = c.documents.reduce((s, d) => s + d.totalAmount, 0);
    // Payments directly linked to documents + payments at client level
    const paidFromDocs = c.documents.reduce(
      (s, d) =>
        s +
        d.payments
          .filter((p) => p.direction === "in")
          .reduce((a, p) => a + p.amount, 0),
      0
    );
    const paidAtClient = c.payments
      .filter((p) => p.direction === "in" && !p.documentId)
      .reduce((a, p) => a + p.amount, 0);
    const totalPaid = paidFromDocs + paidAtClient;
    const outstanding = totalInvoiced - totalPaid;

    const buckets: Record<AgingBucket, number> = {
      current: 0,
      "0_30": 0,
      "31_60": 0,
      "61_90": 0,
      over_90: 0,
    };

    for (const d of c.documents) {
      const docPaid = d.payments
        .filter((p) => p.direction === "in")
        .reduce((a, p) => a + p.amount, 0);
      const docOut = d.totalAmount - docPaid;
      if (docOut <= 0) continue;
      const due = new Date(d.docDate);
      due.setDate(due.getDate() + c.creditDays);
      const daysLate = Math.floor(
        (asOf.getTime() - due.getTime()) / (1000 * 60 * 60 * 24)
      );
      buckets[bucketFor(daysLate)] += docOut;
    }

    rows.push({
      clientId: c.id,
      clientName: c.name,
      totalInvoiced,
      totalPaid,
      outstanding,
      buckets,
    });
  }
  return rows;
}
