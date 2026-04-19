import { PageHeader } from "@/components/PageHeader";
import { BankOcrImporter } from "@/components/BankOcrImporter";
import { prisma } from "@/lib/db";
import { aiEnabled } from "@/lib/ai/claude";

export default async function StatementImportPage() {
  const [clients, docs] = await Promise.all([
    prisma.client.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    prisma.document.findMany({
      where: { docType: { in: ["NV", "CI", "PR"] } },
      select: { id: true, docNumber: true, clientId: true },
      orderBy: { docDate: "desc" },
      take: 500,
    }),
  ]);

  return (
    <div>
      <PageHeader
        title="Bank Statement Import (AI OCR)"
        description="Upload a photo of your bank statement. Claude extracts transactions and you match them to clients/documents."
      />
      <div className="px-8 py-6">
        <BankOcrImporter
          clients={clients}
          docs={docs}
          aiEnabled={aiEnabled()}
        />
      </div>
    </div>
  );
}
