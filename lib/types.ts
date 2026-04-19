export type DocumentType = "QT" | "NV" | "PR" | "CI" | "PL";

export const DOCUMENT_TYPES: DocumentType[] = ["QT", "NV", "PR", "CI", "PL"];

export const DOCUMENT_TYPE_LABELS: Record<DocumentType, string> = {
  QT: "Quotation",
  NV: "Invoice",
  PR: "Proforma Invoice",
  CI: "Commercial Invoice",
  PL: "Packing List",
};

export type LineItem = {
  id: string;
  itemCode?: string;
  description: string;
  descriptionCn?: string;
  hsCode?: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  imageDataUrl?: string;
  // shipping fields (used by CI/PL)
  dimensionLxWxH?: string;
  netWeightKg?: number;
  grossWeightKg?: number;
  cbm?: number;
  packageNo?: string;
};

export type ClientInfo = {
  name: string;
  addressLines: string[];
  phone?: string;
  contactPerson?: string;
};

export type DocumentData = {
  docType: DocumentType;
  docNumber: string;
  docDate: string;
  expirationDate?: string;
  clientPrqRef?: string;
  clientPoRef?: string;
  client: ClientInfo;
  lineItems: LineItem[];
  miscCharges: number;
  termsConditions: string[];
  countryOfOrigin?: string;
  notes?: string;
};

export type ClientPreset = {
  id: string;
  name: string;
  addresses: { label: string; lines: string[] }[];
  phones: string[];
  contacts: { name: string; role?: string }[];
};
