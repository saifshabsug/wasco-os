import "server-only";
import { prisma } from "../db";
import type { DocumentData, DocumentType, LineItem } from "../types";
import { formatDateHuman } from "../numbering";

export type DocumentListItem = {
  id: string;
  docType: DocumentType;
  docNumber: string;
  docDate: Date;
  status: string;
  clientId: string;
  clientName: string;
  totalAmount: number;
  countryCode: string;
};

export type ListFilters = {
  docType?: DocumentType;
  clientId?: string;
  status?: string;
  from?: Date;
  to?: Date;
  search?: string;
};

export async function listDocuments(
  filters: ListFilters = {}
): Promise<DocumentListItem[]> {
  const where: Record<string, unknown> = {};
  if (filters.docType) where.docType = filters.docType;
  if (filters.clientId) where.clientId = filters.clientId;
  if (filters.status) where.status = filters.status;
  if (filters.from || filters.to) {
    where.docDate = {
      ...(filters.from ? { gte: filters.from } : {}),
      ...(filters.to ? { lte: filters.to } : {}),
    };
  }
  if (filters.search) {
    where.OR = [
      { docNumber: { contains: filters.search } },
      { clientPrqRef: { contains: filters.search } },
      { clientPoRef: { contains: filters.search } },
    ];
  }

  const rows = await prisma.document.findMany({
    where,
    orderBy: { docDate: "desc" },
    include: { client: { select: { name: true } } },
    take: 500,
  });

  return rows.map((r) => ({
    id: r.id,
    docType: r.docType as DocumentType,
    docNumber: r.docNumber,
    docDate: r.docDate,
    status: r.status,
    clientId: r.clientId,
    clientName: r.client.name,
    totalAmount: r.totalAmount,
    countryCode: r.countryCode,
  }));
}

export async function getDocument(id: string) {
  return prisma.document.findUnique({
    where: { id },
    include: {
      lineItems: { orderBy: { position: "asc" } },
      payments: true,
      client: true,
    },
  });
}

export type SaveDocumentInput = {
  id?: string;
  docType: DocumentType;
  docDate: Date;
  expirationDate?: Date;
  clientId: string;
  supplierId?: string;
  clientPrqRef?: string;
  clientPoRef?: string;
  countryCode: string;
  countryOfOrigin: string;
  miscCharges: number;
  termsConditions: string[];
  clientSnapshot: DocumentData["client"];
  status?: string;
  lineItems: Omit<LineItem, "id">[];
  docNumber?: string;
};

export async function nextDocNumber(
  docType: DocumentType,
  countryCode: string,
  date: Date
) {
  const record = await prisma.docSequence.upsert({
    where: { docType },
    update: { sequence: { increment: 1 } },
    create: { docType, sequence: 101 },
  });
  const seq = String(record.sequence).padStart(3, "0");
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}${m}${d}${docType}${seq}${countryCode}`;
}

export async function peekNextDocNumber(
  docType: DocumentType,
  countryCode: string,
  date: Date
) {
  const record = await prisma.docSequence.findUnique({
    where: { docType },
  });
  const seq = String((record?.sequence ?? 100) + 1).padStart(3, "0");
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}${m}${d}${docType}${seq}${countryCode}`;
}

export async function saveDocument(input: SaveDocumentInput) {
  const total = input.lineItems.reduce(
    (s, i) => s + i.quantity * i.unitPrice,
    0
  );
  const grand = total + (input.miscCharges || 0);

  if (input.id) {
    // Update existing
    await prisma.document.update({
      where: { id: input.id },
      data: {
        docType: input.docType,
        docDate: input.docDate,
        expirationDate: input.expirationDate,
        clientId: input.clientId,
        supplierId: input.supplierId || null,
        clientPrqRef: input.clientPrqRef,
        clientPoRef: input.clientPoRef,
        countryCode: input.countryCode,
        countryOfOrigin: input.countryOfOrigin,
        miscCharges: input.miscCharges,
        termsConditions: JSON.stringify(input.termsConditions),
        clientSnapshot: JSON.stringify(input.clientSnapshot),
        totalAmount: grand,
        status: input.status,
        lineItems: {
          deleteMany: {},
          create: input.lineItems.map((li, idx) => ({
            position: idx,
            itemCode: li.itemCode,
            description: li.description,
            descriptionCn: li.descriptionCn,
            hsCode: li.hsCode,
            quantity: li.quantity,
            unit: li.unit,
            unitPrice: li.unitPrice,
            imageDataUrl: li.imageDataUrl,
            dimensionLxWxH: li.dimensionLxWxH,
            netWeightKg: li.netWeightKg,
            grossWeightKg: li.grossWeightKg,
            cbm: li.cbm,
            packageNo: li.packageNo,
          })),
        },
      },
    });
    return input.id;
  }

  // New document: generate number if not provided
  const docNumber =
    input.docNumber ||
    (await nextDocNumber(input.docType, input.countryCode, input.docDate));

  const created = await prisma.document.create({
    data: {
      docType: input.docType,
      docNumber,
      docDate: input.docDate,
      expirationDate: input.expirationDate,
      clientId: input.clientId,
      supplierId: input.supplierId || null,
      clientPrqRef: input.clientPrqRef,
      clientPoRef: input.clientPoRef,
      countryCode: input.countryCode,
      countryOfOrigin: input.countryOfOrigin,
      miscCharges: input.miscCharges,
      termsConditions: JSON.stringify(input.termsConditions),
      clientSnapshot: JSON.stringify(input.clientSnapshot),
      totalAmount: grand,
      status: input.status ?? "draft",
      lineItems: {
        create: input.lineItems.map((li, idx) => ({
          position: idx,
          itemCode: li.itemCode,
          description: li.description,
          descriptionCn: li.descriptionCn,
          hsCode: li.hsCode,
          quantity: li.quantity,
          unit: li.unit,
          unitPrice: li.unitPrice,
          imageDataUrl: li.imageDataUrl,
          dimensionLxWxH: li.dimensionLxWxH,
          netWeightKg: li.netWeightKg,
          grossWeightKg: li.grossWeightKg,
          cbm: li.cbm,
          packageNo: li.packageNo,
        })),
      },
    },
  });

  return created.id;
}

export async function deleteDocument(id: string) {
  await prisma.document.delete({ where: { id } });
}

export async function setDocumentStatus(id: string, status: string) {
  await prisma.document.update({ where: { id }, data: { status } });
}

export function toDocumentData(
  doc: NonNullable<Awaited<ReturnType<typeof getDocument>>>
): DocumentData {
  const snap = JSON.parse(doc.clientSnapshot || "{}") as DocumentData["client"];
  const terms = JSON.parse(doc.termsConditions || "[]") as string[];
  return {
    docType: doc.docType as DocumentType,
    docNumber: doc.docNumber,
    docDate: formatDateHuman(doc.docDate),
    expirationDate: doc.expirationDate
      ? formatDateHuman(doc.expirationDate)
      : undefined,
    clientPrqRef: doc.clientPrqRef ?? undefined,
    clientPoRef: doc.clientPoRef ?? undefined,
    client: snap,
    lineItems: doc.lineItems.map((li) => ({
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
    })),
    miscCharges: doc.miscCharges,
    termsConditions: terms,
    countryOfOrigin: doc.countryOfOrigin,
  };
}
