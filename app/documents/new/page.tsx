import { DocumentForm } from "@/components/DocumentForm";
import { PageHeader } from "@/components/PageHeader";
import { listClients } from "@/lib/data/clients";
import { listSuppliers } from "@/lib/data/suppliers";
import { peekNextDocNumber } from "@/lib/data/documents";

export default async function NewDocumentPage() {
  const [clients, suppliers] = await Promise.all([
    listClients(),
    listSuppliers(),
  ]);
  const docNumber = await peekNextDocNumber(
    "QT",
    clients[0]?.countryCode ?? "KW",
    new Date()
  );
  return (
    <div>
      <PageHeader
        title="New Document"
        description="Create a quotation, invoice, proforma, commercial invoice, or packing list."
      />
      <div className="px-8 py-6">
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
          initialDocNumber={docNumber}
        />
      </div>
    </div>
  );
}
