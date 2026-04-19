import { notFound } from "next/navigation";
import { SupplierForm } from "@/components/SupplierForm";
import { SupplierRiskPanel } from "@/components/SupplierRiskPanel";
import { PageHeader } from "@/components/PageHeader";
import { prisma } from "@/lib/db";
import { getSupplier } from "@/lib/data/suppliers";
import { aiEnabled } from "@/lib/ai/claude";
import type { RiskAnalysis } from "@/lib/ai/risk-scoring";

export default async function EditSupplierPage(
  props: PageProps<"/suppliers/[id]">
) {
  const { id } = await props.params;
  const [supplier, raw] = await Promise.all([
    getSupplier(id),
    prisma.supplier.findUnique({
      where: { id },
      select: { riskAnalysis: true, riskAnalyzedAt: true },
    }),
  ]);
  if (!supplier || !raw) notFound();

  const initialAnalysis: RiskAnalysis | null = raw.riskAnalysis
    ? (JSON.parse(raw.riskAnalysis) as RiskAnalysis)
    : null;

  return (
    <div>
      <PageHeader
        title={supplier.name}
        description={`${supplier.city ?? ""}, ${supplier.country}`}
      />
      <div className="space-y-6 px-8 py-6">
        <SupplierRiskPanel
          supplierId={supplier.id}
          supplierName={supplier.name}
          initialAnalysis={initialAnalysis}
          analyzedAt={raw.riskAnalyzedAt}
          aiEnabled={aiEnabled()}
        />
        <SupplierForm initial={supplier} />
      </div>
    </div>
  );
}
