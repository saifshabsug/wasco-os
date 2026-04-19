import { notFound } from "next/navigation";
import { DocumentForm, type InitialDoc } from "@/components/DocumentForm";
import { PageHeader } from "@/components/PageHeader";
import { listClients } from "@/lib/data/clients";
import { listSuppliers } from "@/lib/data/suppliers";
import { getDocument } from "@/lib/data/documents";
import { listOrderCosts } from "@/lib/data/costs";
import type { DocumentType, LineItem } from "@/lib/types";
import { DeleteDocButton } from "@/components/DeleteDocButton";
import { OrderCostsEditor } from "@/components/OrderCostsEditor";

export default async function EditDocumentPage(
  props: PageProps<"/documents/[id]">
) {
  const { id } = await props.params;
  const [doc, clients, suppliers, costs] = await Promise.all([
    getDocument(id),
    listClients(),
    listSuppliers(),
    listOrderCosts(id),
  ]);
  if (!doc) notFound();

  const lineItems: LineItem[] = doc.lineItems.map((li) => ({
    id: li.id,
    itemCode: li.itemCode ?? undefined,
    description: li.description,
    descriptionCn: li.descriptionCn ?? undefined,
    hsCode: li.hsCode ?? undefined,
    quantity: li.quantity,
    unit: li.unit,
    unitPrice: li.unitPrice,
    imageDataUrl: li.imageDataUrl ?? undefined,
    dimensionLxWxH: li.dimensionLxWxH ?? undefined,
    netWeightKg: li.netWeightKg ?? undefined,
    grossWeightKg: li.grossWeightKg ?? undefined,
    cbm: li.cbm ?? undefined,
    packageNo: li.packageNo ?? undefined,
  }));

  const initialDoc: InitialDoc = {
    id: doc.id,
    docType: doc.docType as DocumentType,
    docNumber: doc.docNumber,
    docDate: doc.docDate.toISOString().slice(0, 10),
    expirationDate: doc.expirationDate
      ? doc.expirationDate.toISOString().slice(0, 10)
      : undefined,
    clientId: doc.clientId,
    supplierId: doc.supplierId ?? undefined,
    clientPrqRef: doc.clientPrqRef ?? undefined,
    clientPoRef: doc.clientPoRef ?? undefined,
    countryCode: doc.countryCode,
    countryOfOrigin: doc.countryOfOrigin,
    miscCharges: doc.miscCharges,
    termsConditions: JSON.parse(doc.termsConditions || "[]"),
    status: doc.status,
    lineItems,
    clientSnapshot: JSON.parse(doc.clientSnapshot || "{}"),
  };

  return (
    <div>
      <PageHeader
        title={`${doc.docType} · ${doc.docNumber}`}
        description={`${doc.client.name} · status: ${doc.status}`}
        action={<DeleteDocButton id={doc.id} />}
      />
      <div className="space-y-6 px-8 py-6">
        <OrderCostsEditor
          documentId={doc.id}
          costs={costs}
          suppliers={suppliers.map((s) => ({ id: s.id, name: s.name }))}
          revenue={doc.totalAmount}
        />

        <DocumentForm
          clients={clients.map((c) => ({
            id: c.id,
            name: c.name,
            countryCode: c.countryCode,
            addresses: c.addresses,
            phones: c.phones,
            contacts: c.contacts,
          }))}
          suppliers={suppliers.map((s) => ({
            id: s.id,
            name: s.name,
            city: s.city,
            country: s.country,
          }))}
          initialDoc={initialDoc}
          initialDocNumber={doc.docNumber}
        />
      </div>
    </div>
  );
}
