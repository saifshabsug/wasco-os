import { renderToFile, type DocumentProps } from "@react-pdf/renderer";
import React, { type ReactElement } from "react";
import { WascoPDFDocument } from "../components/PDFDocument";
import { registerCjkFontNode } from "../lib/fonts";
import type { DocumentData } from "../lib/types";

function doc(data: DocumentData): ReactElement<DocumentProps> {
  return React.createElement(WascoPDFDocument, {
    data,
  }) as unknown as ReactElement<DocumentProps>;
}

// Dummy client used in all samples — safe to commit to a public repo.
const sampleClient = {
  name: "Sample Industries Co.",
  addressLines: [
    "Industrial Area, Sector A",
    "PO Box 0000, City",
    "Country",
  ],
  phone: "+00 0000000",
  contactPerson: "Mr. John Smith",
};

const shippingItems = [
  {
    id: "1",
    itemCode: "03030474 | 950",
    description: "Chain, 20A-2 Duplex roller chain",
    descriptionCn: "20A-2 双排滚子链",
    hsCode: "732599100000",
    quantity: 150,
    unit: "M",
    unitPrice: 27,
    dimensionLxWxH: "30 x 30 x 40",
    cbm: 0.036,
    netWeightKg: 45,
    grossWeightKg: 50,
    packageNo: "Pkg 1/3",
  },
  {
    id: "2",
    itemCode: "03060467 | 908",
    description: "Pump, Vertical Multistage Pump, DN40, SDL8-80, DEFU BRAND",
    descriptionCn: "垂直多级泵",
    hsCode: "841370999000",
    quantity: 2,
    unit: "PCS",
    unitPrice: 1490,
    dimensionLxWxH: "60 x 40 x 80",
    cbm: 0.192,
    netWeightKg: 180,
    grossWeightKg: 210,
    packageNo: "Pkg 2/3",
  },
  {
    id: "3",
    itemCode: "03040274 | 467",
    description: "Valve, Pressure Safety Valve, DN80/125",
    descriptionCn: "压力安全阀",
    hsCode: "848180900000",
    quantity: 2,
    unit: "PCS",
    unitPrice: 200,
    dimensionLxWxH: "25 x 25 x 30",
    cbm: 0.019,
    netWeightKg: 12,
    grossWeightKg: 15,
    packageNo: "Pkg 3/3",
  },
];

const quotationSample: DocumentData = {
  docType: "QT",
  docNumber: "20250718QT101KW",
  docDate: "18-Jul-25",
  expirationDate: "29-Jul-25",
  clientPrqRef: "PRQ_000001",
  client: sampleClient,
  lineItems: [
    {
      id: "1",
      description:
        "Wheel, Frictional Wheel, OD 360mm, ID 170mm, Thick 80mm",
      quantity: 50,
      unit: "PCS",
      unitPrice: 170,
    },
  ],
  miscCharges: 250,
  termsConditions: [
    "Payment Terms : 100% T.T in advance .",
    "Lead time 20-25 working days after receive the payment.",
    "Shipping: LCL by sea .",
  ],
};

const proformaSample: DocumentData = {
  docType: "PR",
  docNumber: "20260409PR101KW",
  docDate: "9-Apr-26",
  clientPoRef: "PO-SAMPLE-001",
  client: sampleClient,
  lineItems: [
    {
      id: "1",
      description: "(Air Freight Cost - Ref PO# SAMPLE-001)",
      quantity: 1,
      unit: "PCS",
      unitPrice: 1170,
    },
  ],
  miscCharges: 0,
  termsConditions: [
    "PAYMENT TERM: 100 % T/T IN ADVANCE .",
    "PRODUCTION TIME:1 DAYS +CFR.",
  ],
};

const commercialInvoiceSample: DocumentData = {
  docType: "CI",
  docNumber: "20251212CI101KW",
  docDate: "12-Dec-25",
  clientPoRef: "PO-SAMPLE-001 + PO-SAMPLE-002",
  client: sampleClient,
  lineItems: shippingItems,
  miscCharges: 0,
  termsConditions: [],
  countryOfOrigin: "CHINA",
};

const packingListSample: DocumentData = {
  ...commercialInvoiceSample,
  docType: "PL",
  docNumber: "20251212PL101KW",
};

async function main() {
  await registerCjkFontNode();
  await renderToFile(doc(quotationSample), "./public/sample-quotation.pdf");
  await renderToFile(doc(proformaSample), "./public/sample-proforma.pdf");
  await renderToFile(
    doc(commercialInvoiceSample),
    "./public/sample-commercial-invoice.pdf"
  );
  await renderToFile(doc(packingListSample), "./public/sample-packing-list.pdf");
  console.log(
    "Wrote sample-quotation.pdf, sample-proforma.pdf, sample-commercial-invoice.pdf, sample-packing-list.pdf"
  );
}

main();
