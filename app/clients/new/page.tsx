import { ClientForm } from "@/components/ClientForm";
import { PageHeader } from "@/components/PageHeader";

export default function NewClientPage() {
  return (
    <div>
      <PageHeader title="New Client" description="Add a company you sell to." />
      <div className="px-8 py-6">
        <ClientForm />
      </div>
    </div>
  );
}
