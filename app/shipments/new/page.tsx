import { PageHeader } from "@/components/PageHeader";
import { ShipmentForm } from "@/components/ShipmentForm";
import { prisma } from "@/lib/db";

export default async function NewShipmentPage() {
  const [clients, docs] = await Promise.all([
    prisma.client.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    prisma.document.findMany({
      where: { docType: { in: ["NV", "CI", "PR"] } },
      select: { id: true, docNumber: true },
      orderBy: { docDate: "desc" },
      take: 500,
    }),
  ]);
  return (
    <div>
      <PageHeader
        title="New Shipment"
        description="Create a shipment record. A public tracking link will be generated for your client."
      />
      <div className="px-8 py-6">
        <ShipmentForm clients={clients} docs={docs} />
      </div>
    </div>
  );
}
