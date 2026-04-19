import { notFound } from "next/navigation";
import { ClientForm } from "@/components/ClientForm";
import { PageHeader } from "@/components/PageHeader";
import { getClient } from "@/lib/data/clients";

export default async function EditClientPage(props: PageProps<"/clients/[id]">) {
  const { id } = await props.params;
  const client = await getClient(id);
  if (!client) notFound();
  return (
    <div>
      <PageHeader
        title={client.name}
        description={`Country: ${client.countryCode}`}
      />
      <div className="px-8 py-6">
        <ClientForm initial={client} />
      </div>
    </div>
  );
}
