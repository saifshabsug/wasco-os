import { SupplierForm } from "@/components/SupplierForm";
import { PageHeader } from "@/components/PageHeader";

export default function NewSupplierPage() {
  return (
    <div>
      <PageHeader title="New Supplier" description="Add a Chinese supplier." />
      <div className="px-8 py-6">
        <SupplierForm />
      </div>
    </div>
  );
}
