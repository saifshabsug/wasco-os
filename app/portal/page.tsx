import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { FileText, Truck } from "lucide-react";

function formatMoney(n: number) {
  return n.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export default async function PortalHomePage() {
  const session = await auth();
  const clientId = session?.user?.clientId;
  if (!clientId) redirect("/login");

  const [client, documents, shipments, outstanding] = await Promise.all([
    prisma.client.findUnique({ where: { id: clientId } }),
    prisma.document.findMany({
      where: { clientId },
      orderBy: { docDate: "desc" },
      take: 5,
    }),
    prisma.shipment.findMany({
      where: { clientId },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { events: { orderBy: { occurredAt: "desc" }, take: 1 } },
    }),
    prisma.document.aggregate({
      where: {
        clientId,
        docType: { in: ["NV", "CI"] },
        status: { not: "paid" },
      },
      _sum: { totalAmount: true },
      _count: true,
    }),
  ]);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Welcome, {client?.name}</h1>
        <p className="mt-1 text-sm text-zinc-600">
          Your documents and shipments with Wasco Trading.
        </p>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
          <div className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Documents on file
          </div>
          <div className="mt-2 text-3xl font-bold">{documents.length}+</div>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
          <div className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Active shipments
          </div>
          <div className="mt-2 text-3xl font-bold">
            {shipments.filter((s) => s.status !== "delivered").length}
          </div>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
          <div className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Open balance
          </div>
          <div className="mt-2 text-2xl font-bold text-red-700">
            $ {formatMoney(outstanding._sum.totalAmount ?? 0)}
          </div>
          <div className="mt-1 text-xs text-zinc-500">
            across {outstanding._count} invoice
            {outstanding._count === 1 ? "" : "s"}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-zinc-500">
              <FileText size={14} /> Recent documents
            </h2>
            <Link
              href="/portal/documents"
              className="text-xs font-semibold text-red-700 underline"
            >
              All →
            </Link>
          </div>
          <div className="divide-y divide-zinc-100">
            {documents.length === 0 ? (
              <div className="py-6 text-center text-sm text-zinc-500">
                No documents yet.
              </div>
            ) : (
              documents.map((d) => (
                <div key={d.id} className="flex items-center justify-between py-2 text-sm">
                  <div>
                    <div className="font-mono text-xs font-semibold">
                      {d.docNumber}
                    </div>
                    <div className="mt-0.5 text-xs text-zinc-500">
                      {d.docType} · {d.status}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold">
                      $ {formatMoney(d.totalAmount)}
                    </div>
                    <div className="text-[10px] text-zinc-500">
                      {new Date(d.docDate).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-zinc-500">
              <Truck size={14} /> Recent shipments
            </h2>
            <Link
              href="/portal/shipments"
              className="text-xs font-semibold text-red-700 underline"
            >
              All →
            </Link>
          </div>
          <div className="divide-y divide-zinc-100">
            {shipments.length === 0 ? (
              <div className="py-6 text-center text-sm text-zinc-500">
                No shipments yet.
              </div>
            ) : (
              shipments.map((s) => (
                <div key={s.id} className="flex items-center justify-between py-2 text-sm">
                  <div>
                    <div className="font-mono text-xs font-semibold">
                      {s.shipmentNumber}
                    </div>
                    <div className="mt-0.5 text-xs text-zinc-500">
                      {s.mode} · {s.status}
                      {s.events[0]
                        ? ` · last update ${new Date(s.events[0].occurredAt).toLocaleDateString()}`
                        : ""}
                    </div>
                  </div>
                  <Link
                    href={`/track/${s.trackingToken}`}
                    target="_blank"
                    className="text-xs font-semibold text-red-700 underline"
                  >
                    Track
                  </Link>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
