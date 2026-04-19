export const COST_CATEGORIES = [
  "supplier",
  "shipping",
  "commission",
  "bank_fee",
  "inspection",
  "customs",
  "other",
] as const;
export type CostCategory = (typeof COST_CATEGORIES)[number];

export const COST_LABEL: Record<CostCategory, string> = {
  supplier: "Supplier",
  shipping: "Shipping",
  commission: "Commission",
  bank_fee: "Bank Fee",
  inspection: "Inspection",
  customs: "Customs",
  other: "Other",
};

export type OrderCostRecord = {
  id: string;
  documentId: string;
  category: CostCategory;
  description: string | null;
  amount: number;
  currency: string;
  supplierId: string | null;
  supplierName: string | null;
  incurredAt: Date;
  notes: string | null;
};
