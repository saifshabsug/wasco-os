import "server-only";
import { prisma } from "../db";

export type ForecastBucket = {
  label: string;
  fromIso: string;
  toIso: string;
  expected: number;
  overdue: number;
  documentCount: number;
};

/**
 * Cash flow forecast based on credit terms:
 * each unpaid NV/CI invoice is due on docDate + client.creditDays.
 */
export async function cashFlowForecast(
  from: Date = new Date(),
  daysAhead = 90
): Promise<ForecastBucket[]> {
  const asOf = new Date(from);
  asOf.setHours(0, 0, 0, 0);

  const docs = await prisma.document.findMany({
    where: {
      docType: { in: ["NV", "CI"] },
      status: { not: "paid" },
    },
    include: {
      client: { select: { creditDays: true } },
      payments: { where: { direction: "in" } },
    },
  });

  const buckets: Array<{ label: string; from: Date; to: Date }> = [
    { label: "Overdue", from: new Date(0), to: asOf },
    {
      label: "Next 7 days",
      from: asOf,
      to: addDays(asOf, 7),
    },
    {
      label: "8-30 days",
      from: addDays(asOf, 7),
      to: addDays(asOf, 30),
    },
    {
      label: "31-60 days",
      from: addDays(asOf, 30),
      to: addDays(asOf, 60),
    },
    {
      label: "61-90 days",
      from: addDays(asOf, 60),
      to: addDays(asOf, daysAhead),
    },
  ];

  const out: ForecastBucket[] = buckets.map((b) => ({
    label: b.label,
    fromIso: b.from.toISOString(),
    toIso: b.to.toISOString(),
    expected: 0,
    overdue: 0,
    documentCount: 0,
  }));

  for (const d of docs) {
    const paid = d.payments.reduce((s, p) => s + p.amount, 0);
    const outstanding = d.totalAmount - paid;
    if (outstanding <= 0) continue;
    const due = addDays(d.docDate, d.client.creditDays);
    let placed = false;
    for (let i = 0; i < buckets.length; i++) {
      if (due < buckets[i].to) {
        out[i].expected += outstanding;
        out[i].documentCount += 1;
        if (i === 0) out[i].overdue += outstanding;
        placed = true;
        break;
      }
    }
    if (!placed) {
      // beyond 90 days: place in the last bucket
      out[out.length - 1].expected += outstanding;
      out[out.length - 1].documentCount += 1;
    }
  }

  return out;
}

export type RepeatCandidate = {
  clientId: string;
  clientName: string;
  lastDocDate: Date | null;
  lastDocNumber: string | null;
  lifetimeValue: number;
  daysSinceLast: number;
};

/**
 * Clients who bought before but have been idle for > minIdleDays.
 * Surfaces the "30 one-time clients" repeat-order opportunity.
 */
export async function repeatOrderCandidates(
  minIdleDays = 180
): Promise<RepeatCandidate[]> {
  const clients = await prisma.client.findMany({
    include: {
      documents: {
        orderBy: { docDate: "desc" },
        take: 1,
      },
    },
  });

  const values = await prisma.document.groupBy({
    by: ["clientId"],
    _sum: { totalAmount: true },
  });
  const valueMap = new Map(
    values.map((v) => [v.clientId, v._sum.totalAmount ?? 0])
  );

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return clients
    .map<RepeatCandidate | null>((c) => {
      const last = c.documents[0];
      if (!last) return null;
      const daysSinceLast = Math.floor(
        (today.getTime() - last.docDate.getTime()) / (1000 * 60 * 60 * 24)
      );
      if (daysSinceLast < minIdleDays) return null;
      return {
        clientId: c.id,
        clientName: c.name,
        lastDocDate: last.docDate,
        lastDocNumber: last.docNumber,
        lifetimeValue: valueMap.get(c.id) ?? 0,
        daysSinceLast,
      };
    })
    .filter((x): x is RepeatCandidate => x !== null)
    .sort((a, b) => b.lifetimeValue - a.lifetimeValue)
    .slice(0, 10);
}

function addDays(d: Date, n: number) {
  const out = new Date(d);
  out.setDate(out.getDate() + n);
  return out;
}
