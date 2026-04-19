"use client";

import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Image,
} from "@react-pdf/renderer";
import type { DocumentData, DocumentType, LineItem } from "@/lib/types";
import { DOCUMENT_TYPE_LABELS } from "@/lib/types";
import { WASCO_COMPANY } from "@/lib/constants";
import { WascoLogoSvg } from "./WascoLogo";
import { CJK_FONT_FAMILY, registerCjkFont } from "@/lib/fonts";

registerCjkFont();

const RED = "#c8102e";
const GRAY = "#666";
const BORDER = "#d0d0d0";

const styles = StyleSheet.create({
  page: {
    fontFamily: "Helvetica",
    fontSize: 9,
    color: "#1a1a1a",
    paddingTop: 30,
    paddingBottom: 40,
    paddingHorizontal: 30,
  },
  pageLandscape: {
    fontFamily: "Helvetica",
    fontSize: 8,
    color: "#1a1a1a",
    paddingTop: 20,
    paddingBottom: 30,
    paddingHorizontal: 22,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  headerLogo: { width: 70, height: 70 },
  headerRight: { alignItems: "flex-end", flexShrink: 1 },
  companyName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#bbb",
    letterSpacing: 0.5,
  },
  companyMeta: { fontSize: 9, marginTop: 2, textAlign: "right" },
  companyMetaBold: {
    fontSize: 9,
    fontWeight: "bold",
    marginTop: 2,
    textAlign: "right",
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: "#d5d5d5",
    marginTop: 4,
    marginBottom: 14,
  },
  toBlock: { alignItems: "flex-end", marginBottom: 20 },
  toLabel: {
    fontSize: 10,
    fontWeight: "bold",
    color: RED,
    marginRight: 4,
  },
  toRow: { flexDirection: "row", alignItems: "flex-start", marginBottom: 2 },
  toText: { fontSize: 10, fontWeight: "bold" },
  toContact: { fontSize: 9, textAlign: "right", marginTop: 1 },
  toAddress: { fontSize: 9, textAlign: "right", marginTop: 2 },
  docTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: RED,
    marginTop: 16,
    marginBottom: 18,
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  metaBlock: { flexGrow: 1, flexBasis: 0 },
  metaLabel: {
    fontSize: 9,
    fontWeight: "bold",
    color: RED,
  },
  metaValue: { fontSize: 9, marginTop: 2 },
  table: { borderWidth: 1, borderColor: BORDER, marginBottom: 10 },
  tableHeaderRow: {
    flexDirection: "row",
    backgroundColor: "#f7f7f7",
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 0.5,
    borderBottomColor: BORDER,
  },
  tableHeaderCell: {
    padding: 5,
    fontSize: 9,
    fontWeight: "bold",
    color: RED,
  },
  tableCell: { padding: 5, fontSize: 9 },
  cellBorderRight: { borderRightWidth: 0.5, borderRightColor: BORDER },
  totalsWrapper: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 6,
  },
  totalsBox: { width: "45%" },
  totalsRow: {
    flexDirection: "row",
    borderWidth: 1,
    borderColor: BORDER,
    borderBottomWidth: 0,
  },
  totalsRowLast: {
    flexDirection: "row",
    borderWidth: 1,
    borderColor: BORDER,
  },
  totalsLabel: {
    width: "55%",
    padding: 5,
    fontSize: 9,
    fontWeight: "bold",
    color: RED,
    backgroundColor: "#fbeaec",
  },
  totalsLabelGray: {
    width: "55%",
    padding: 5,
    fontSize: 9,
    fontWeight: "bold",
    color: "#555",
    backgroundColor: "#f2f2f2",
  },
  totalsLabelGrand: {
    width: "55%",
    padding: 5,
    fontSize: 9,
    fontWeight: "bold",
    color: "white",
    backgroundColor: RED,
  },
  totalsValue: {
    width: "45%",
    padding: 5,
    fontSize: 9,
    fontWeight: "bold",
    textAlign: "right",
    borderLeftWidth: 1,
    borderLeftColor: BORDER,
  },
  totalsValueGrand: {
    width: "45%",
    padding: 5,
    fontSize: 9,
    fontWeight: "bold",
    textAlign: "right",
    color: "white",
    backgroundColor: RED,
    borderLeftWidth: 1,
    borderLeftColor: "white",
  },
  totalWordsText: { marginTop: 14, fontSize: 9 },
  termsTitle: {
    marginTop: 20,
    fontSize: 10,
    fontWeight: "bold",
    color: RED,
    textDecoration: "underline",
  },
  termsItem: { fontSize: 9, marginTop: 4 },
  bankTitle: {
    marginTop: 16,
    fontSize: 10,
    fontWeight: "bold",
    color: RED,
    textDecoration: "underline",
  },
  bankLine: { fontSize: 9, marginTop: 3 },
  itemImage: { width: 60, height: 60, objectFit: "contain" },
  lineItemImagesRow: {
    flexDirection: "row",
    gap: 10,
    flexWrap: "wrap",
    marginTop: 20,
  },
  signatureBlock: { marginTop: 28 },
  signatureCompany: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#aaa",
  },
  signatureLine: { fontSize: 9, color: "#aaa", marginTop: 2 },
  footer: {
    position: "absolute",
    bottom: 18,
    left: 30,
    right: 30,
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 8,
    color: GRAY,
    borderTopWidth: 1,
    borderTopColor: "#eee",
    paddingTop: 6,
  },
  origin: {
    marginTop: 14,
    fontSize: 9,
    fontWeight: "bold",
  },
});

function formatMoney(num: number): string {
  return num.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatNumber(num: number, digits = 3): string {
  return num.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: digits,
  });
}

function numberToWords(num: number): string {
  if (num === 0) return "Zero";
  const belowTwenty = [
    "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
    "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen",
    "Seventeen", "Eighteen", "Nineteen",
  ];
  const tens = [
    "", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy",
    "Eighty", "Ninety",
  ];
  function helper(n: number): string {
    if (n === 0) return "";
    if (n < 20) return belowTwenty[n];
    if (n < 100)
      return tens[Math.floor(n / 10)] + (n % 10 ? " " + belowTwenty[n % 10] : "");
    if (n < 1000)
      return belowTwenty[Math.floor(n / 100)] + " Hundred" + (n % 100 ? " " + helper(n % 100) : "");
    if (n < 1_000_000)
      return helper(Math.floor(n / 1000)) + " Thousand" + (n % 1000 ? " " + helper(n % 1000) : "");
    return helper(Math.floor(n / 1_000_000)) + " Million" + (n % 1_000_000 ? " " + helper(n % 1_000_000) : "");
  }
  const whole = Math.floor(num);
  const cents = Math.round((num - whole) * 100);
  const wholeWords = helper(whole);
  if (cents > 0) return `${wholeWords} & ${helper(cents)}/100 Only`;
  return `${wholeWords} Only`;
}

function CompanyHeader() {
  return (
    <View style={styles.header}>
      <View style={styles.headerLogo}>
        <WascoLogoSvg size={70} />
      </View>
      <View style={styles.headerRight}>
        <Text style={styles.companyName}>{WASCO_COMPANY.name}</Text>
        {WASCO_COMPANY.addressLines.map((line, i) => (
          <Text key={i} style={styles.companyMeta}>
            {line}
          </Text>
        ))}
        <Text style={styles.companyMetaBold}>Mob: {WASCO_COMPANY.phone}</Text>
      </View>
    </View>
  );
}

function ToBlock({ client }: { client: DocumentData["client"] }) {
  return (
    <View style={styles.toBlock}>
      <View style={styles.toRow}>
        <Text style={styles.toLabel}>To:</Text>
        <Text style={styles.toText}>{client.name}</Text>
      </View>
      {client.contactPerson ? (
        <Text style={styles.toContact}>
          Contact person: {client.contactPerson}
        </Text>
      ) : null}
      {client.addressLines.map((line, i) => (
        <Text key={i} style={styles.toAddress}>
          {line}
        </Text>
      ))}
      {client.phone ? <Text style={styles.toAddress}>{client.phone}</Text> : null}
    </View>
  );
}

function Signature() {
  return (
    <View style={styles.signatureBlock}>
      <Text style={styles.signatureCompany}>WASCO TRADING COMPANY</Text>
      <Text style={styles.signatureLine}>………………………………………..</Text>
    </View>
  );
}

function Footer() {
  return (
    <View style={styles.footer} fixed>
      <Text>Mob: {WASCO_COMPANY.phone}</Text>
      <Text>{WASCO_COMPANY.website}</Text>
    </View>
  );
}

// ---------- Standard (QT / NV / PR) ----------

function StandardDoc({ data }: { data: DocumentData }) {
  const subtotal = data.lineItems.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0
  );
  const grandTotal = subtotal + (data.miscCharges || 0);
  const itemsWithImages = data.lineItems.filter((i) => i.imageDataUrl);
  const showBank = data.docType === "PR";

  return (
    <Page size="A4" style={styles.page}>
      <CompanyHeader />
      <View style={styles.divider} />
      <ToBlock client={data.client} />
      <Text style={styles.docTitle}>
        {DOCUMENT_TYPE_LABELS[data.docType]} # {data.docNumber}
      </Text>
      <View style={styles.metaRow}>
        <View style={styles.metaBlock}>
          <Text style={styles.metaLabel}>
            {data.docType === "QT" ? "Quotation Date:" : "Invoice Date:"}
          </Text>
          <Text style={styles.metaValue}>{data.docDate}</Text>
        </View>
        {data.docType === "QT" && data.expirationDate ? (
          <View style={styles.metaBlock}>
            <Text style={styles.metaLabel}>Expiration:</Text>
            <Text style={styles.metaValue}>{data.expirationDate}</Text>
          </View>
        ) : null}
        <View style={styles.metaBlock}>
          <Text style={styles.metaLabel}>Ref:</Text>
          <Text style={styles.metaValue}>
            {data.docType === "QT"
              ? data.clientPrqRef || ""
              : data.clientPoRef
                ? `P.O # ${data.clientPoRef}`
                : ""}
          </Text>
        </View>
      </View>

      <View style={styles.table}>
        <View style={styles.tableHeaderRow}>
          <Text style={[styles.tableHeaderCell, { width: "5%" }, styles.cellBorderRight]}>#</Text>
          <Text style={[styles.tableHeaderCell, { width: "15%" }, styles.cellBorderRight]}>ITEM</Text>
          <Text style={[styles.tableHeaderCell, { width: "40%" }, styles.cellBorderRight]}>DESCRIPTION</Text>
          <Text style={[styles.tableHeaderCell, { width: "12%", textAlign: "center" }, styles.cellBorderRight]}>QTY</Text>
          <Text style={[styles.tableHeaderCell, { width: "14%", textAlign: "right" }, styles.cellBorderRight]}>UNIT PRICE</Text>
          <Text style={[styles.tableHeaderCell, { width: "14%", textAlign: "right" }]}>AMOUNT</Text>
        </View>
        {data.lineItems.map((item, idx) => (
          <View key={item.id} style={styles.tableRow}>
            <Text style={[styles.tableCell, { width: "5%" }, styles.cellBorderRight]}>{idx + 1}</Text>
            <Text style={[styles.tableCell, { width: "15%" }, styles.cellBorderRight]}>{item.itemCode || ""}</Text>
            <Text style={[styles.tableCell, { width: "40%" }, styles.cellBorderRight]}>{item.description}</Text>
            <Text style={[styles.tableCell, { width: "12%", textAlign: "center" }, styles.cellBorderRight]}>
              {item.quantity} {item.unit}
            </Text>
            <Text style={[styles.tableCell, { width: "14%", textAlign: "right" }, styles.cellBorderRight]}>
              $ {formatMoney(item.unitPrice)}
            </Text>
            <Text style={[styles.tableCell, { width: "14%", textAlign: "right" }]}>
              $ {formatMoney(item.quantity * item.unitPrice)}
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.totalsWrapper}>
        <View style={styles.totalsBox}>
          <View style={styles.totalsRow}>
            <Text style={styles.totalsLabel}>Total amount</Text>
            <Text style={styles.totalsValue}>$ {formatMoney(subtotal)}</Text>
          </View>
          <View style={styles.totalsRow}>
            <Text style={styles.totalsLabelGray}>Total Misc Charges</Text>
            <Text style={styles.totalsValue}>$ {formatMoney(data.miscCharges || 0)}</Text>
          </View>
          <View style={styles.totalsRowLast}>
            <Text style={styles.totalsLabelGrand}>Grand total</Text>
            <Text style={styles.totalsValueGrand}>$ {formatMoney(grandTotal)}</Text>
          </View>
        </View>
      </View>

      <Text style={styles.totalWordsText}>
        Total USD {numberToWords(grandTotal)}
      </Text>

      {data.termsConditions.length > 0 ? (
        <>
          <Text style={styles.termsTitle}>Terms and conditions:</Text>
          {data.termsConditions.map((t, i) => (
            <Text key={i} style={styles.termsItem}>
              {i + 1}. {t}
            </Text>
          ))}
        </>
      ) : null}

      {showBank ? (
        <>
          <Text style={styles.bankTitle}>Bank information:</Text>
          <Text style={styles.bankLine}>Bank name: {WASCO_COMPANY.bank.name}</Text>
          <Text style={styles.bankLine}>
            Beneficiary Name: {WASCO_COMPANY.bank.beneficiary}
          </Text>
          <Text style={styles.bankLine}>
            Account Number: {WASCO_COMPANY.bank.accountNumber}
          </Text>
          <Text style={styles.bankLine}>Country: {WASCO_COMPANY.bank.country}</Text>
          <Text style={styles.bankLine}>Address: {WASCO_COMPANY.bank.address}</Text>
          <Text style={styles.bankLine}>IBAN: {WASCO_COMPANY.bank.iban}</Text>
          <Text style={styles.bankLine}>SWIFT Number: {WASCO_COMPANY.bank.swift}</Text>
        </>
      ) : null}

      {itemsWithImages.length > 0 ? (
        <View style={styles.lineItemImagesRow}>
          {itemsWithImages.map((item) => (
            /* eslint-disable-next-line jsx-a11y/alt-text */
            <Image key={item.id} src={item.imageDataUrl!} style={styles.itemImage} />
          ))}
        </View>
      ) : null}

      <Signature />
      <Footer />
    </Page>
  );
}

// ---------- Commercial Invoice (CI) ----------

function CommercialInvoiceDoc({ data }: { data: DocumentData }) {
  const subtotal = data.lineItems.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0
  );
  const grandTotal = subtotal + (data.miscCharges || 0);

  return (
    <Page size="A4" style={[styles.page, { fontFamily: CJK_FONT_FAMILY }]}>
      <CompanyHeader />
      <View style={styles.divider} />
      <ToBlock client={data.client} />
      <Text style={styles.docTitle}>
        COMMERCIAL INVOICE 商业发票 # {data.docNumber}
      </Text>
      <View style={styles.metaRow}>
        <View style={styles.metaBlock}>
          <Text style={styles.metaLabel}>Invoice Date:</Text>
          <Text style={styles.metaValue}>{data.docDate}</Text>
        </View>
        <View style={styles.metaBlock}>
          <Text style={styles.metaLabel}>Ref:</Text>
          <Text style={styles.metaValue}>
            {data.clientPoRef ? `P.O # ${data.clientPoRef}` : ""}
          </Text>
        </View>
      </View>

      <View style={styles.table}>
        <View style={styles.tableHeaderRow}>
          <Text style={[styles.tableHeaderCell, { width: "4%" }, styles.cellBorderRight]}>#</Text>
          <Text style={[styles.tableHeaderCell, { width: "14%" }, styles.cellBorderRight]}>ITEM</Text>
          <Text style={[styles.tableHeaderCell, { width: "32%" }, styles.cellBorderRight]}>DESCRIPTION 产品描述</Text>
          <Text style={[styles.tableHeaderCell, { width: "14%" }, styles.cellBorderRight]}>HS Code 海关编码</Text>
          <Text style={[styles.tableHeaderCell, { width: "6%", textAlign: "center" }, styles.cellBorderRight]}>UNIT</Text>
          <Text style={[styles.tableHeaderCell, { width: "8%", textAlign: "center" }, styles.cellBorderRight]}>QTY 数量</Text>
          <Text style={[styles.tableHeaderCell, { width: "10%", textAlign: "right" }, styles.cellBorderRight]}>UNIT PRICE</Text>
          <Text style={[styles.tableHeaderCell, { width: "12%", textAlign: "right" }]}>AMOUNT</Text>
        </View>
        {data.lineItems.map((item, idx) => (
          <View key={item.id} style={styles.tableRow}>
            <Text style={[styles.tableCell, { width: "4%" }, styles.cellBorderRight]}>{idx + 1}</Text>
            <Text style={[styles.tableCell, { width: "14%" }, styles.cellBorderRight]}>{item.itemCode || ""}</Text>
            <View style={[styles.tableCell, { width: "32%" }, styles.cellBorderRight]}>
              <Text>{item.description}</Text>
              {item.descriptionCn ? (
                <Text style={{ marginTop: 2 }}>{item.descriptionCn}</Text>
              ) : null}
            </View>
            <Text style={[styles.tableCell, { width: "14%" }, styles.cellBorderRight]}>{item.hsCode || ""}</Text>
            <Text style={[styles.tableCell, { width: "6%", textAlign: "center" }, styles.cellBorderRight]}>{item.unit}</Text>
            <Text style={[styles.tableCell, { width: "8%", textAlign: "center" }, styles.cellBorderRight]}>{item.quantity}</Text>
            <Text style={[styles.tableCell, { width: "10%", textAlign: "right" }, styles.cellBorderRight]}>
              $ {formatMoney(item.unitPrice)}
            </Text>
            <Text style={[styles.tableCell, { width: "12%", textAlign: "right" }]}>
              $ {formatMoney(item.quantity * item.unitPrice)}
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.totalsWrapper}>
        <View style={styles.totalsBox}>
          <View style={styles.totalsRow}>
            <Text style={styles.totalsLabel}>Total amount</Text>
            <Text style={styles.totalsValue}>$ {formatMoney(subtotal)}</Text>
          </View>
          <View style={styles.totalsRow}>
            <Text style={styles.totalsLabelGray}>Total Misc Charges</Text>
            <Text style={styles.totalsValue}>$ {formatMoney(data.miscCharges || 0)}</Text>
          </View>
          <View style={styles.totalsRowLast}>
            <Text style={styles.totalsLabelGrand}>Grand total 总申报价值</Text>
            <Text style={styles.totalsValueGrand}>$ {formatMoney(grandTotal)}</Text>
          </View>
        </View>
      </View>

      <Text style={styles.totalWordsText}>
        Total USD {numberToWords(grandTotal)}
      </Text>

      <Text style={styles.origin}>
        Country of Origin (发件地国家): {data.countryOfOrigin || "CHINA"}
      </Text>

      <Signature />
      <Footer />
    </Page>
  );
}

// ---------- Packing List (PL) ----------

function totalCbm(items: LineItem[]) {
  return items.reduce((s, i) => s + (i.cbm || 0), 0);
}
function totalNet(items: LineItem[]) {
  return items.reduce((s, i) => s + (i.netWeightKg || 0), 0);
}
function totalGross(items: LineItem[]) {
  return items.reduce((s, i) => s + (i.grossWeightKg || 0), 0);
}

function PackingListDoc({ data }: { data: DocumentData }) {
  const items = data.lineItems;
  return (
    <Page
      size="A4"
      orientation="landscape"
      style={[styles.pageLandscape, { fontFamily: CJK_FONT_FAMILY }]}
    >
      <CompanyHeader />
      <View style={styles.divider} />
      <ToBlock client={data.client} />
      <Text style={[styles.docTitle, { marginTop: 10, marginBottom: 10 }]}>
        PACKING LIST 装箱单 # {data.docNumber}
      </Text>
      <View style={[styles.metaRow, { marginBottom: 10 }]}>
        <View style={styles.metaBlock}>
          <Text style={styles.metaLabel}>Invoice Date:</Text>
          <Text style={styles.metaValue}>{data.docDate}</Text>
        </View>
        <View style={styles.metaBlock}>
          <Text style={styles.metaLabel}>Ref:</Text>
          <Text style={styles.metaValue}>
            {data.clientPoRef ? `P.O # ${data.clientPoRef}` : ""}
          </Text>
        </View>
      </View>

      <View style={styles.table}>
        <View style={styles.tableHeaderRow}>
          <Text style={[styles.tableHeaderCell, { width: "4%" }, styles.cellBorderRight]}>#</Text>
          <Text style={[styles.tableHeaderCell, { width: "12%" }, styles.cellBorderRight]}>ITEM</Text>
          <Text style={[styles.tableHeaderCell, { width: "24%" }, styles.cellBorderRight]}>DESCRIPTION 产品描述</Text>
          <Text style={[styles.tableHeaderCell, { width: "12%" }, styles.cellBorderRight]}>DIMENSION LxWxH</Text>
          <Text style={[styles.tableHeaderCell, { width: "10%" }, styles.cellBorderRight]}>HS Code</Text>
          <Text style={[styles.tableHeaderCell, { width: "8%", textAlign: "center" }, styles.cellBorderRight]}>QTY</Text>
          <Text style={[styles.tableHeaderCell, { width: "7%", textAlign: "right" }, styles.cellBorderRight]}>CBM</Text>
          <Text style={[styles.tableHeaderCell, { width: "8%", textAlign: "right" }, styles.cellBorderRight]}>N.W. (KGS)</Text>
          <Text style={[styles.tableHeaderCell, { width: "8%", textAlign: "right" }, styles.cellBorderRight]}>G.W. (KGS)</Text>
          <Text style={[styles.tableHeaderCell, { width: "7%" }]}>Package No</Text>
        </View>
        {items.map((item, idx) => (
          <View key={item.id} style={styles.tableRow}>
            <Text style={[styles.tableCell, { width: "4%" }, styles.cellBorderRight]}>{idx + 1}</Text>
            <Text style={[styles.tableCell, { width: "12%" }, styles.cellBorderRight]}>{item.itemCode || ""}</Text>
            <View style={[styles.tableCell, { width: "24%" }, styles.cellBorderRight]}>
              <Text>{item.description}</Text>
              {item.descriptionCn ? (
                <Text style={{ marginTop: 2 }}>{item.descriptionCn}</Text>
              ) : null}
            </View>
            <Text style={[styles.tableCell, { width: "12%" }, styles.cellBorderRight]}>{item.dimensionLxWxH || ""}</Text>
            <Text style={[styles.tableCell, { width: "10%" }, styles.cellBorderRight]}>{item.hsCode || ""}</Text>
            <Text style={[styles.tableCell, { width: "8%", textAlign: "center" }, styles.cellBorderRight]}>
              {item.quantity} {item.unit}
            </Text>
            <Text style={[styles.tableCell, { width: "7%", textAlign: "right" }, styles.cellBorderRight]}>
              {item.cbm ? formatNumber(item.cbm) : ""}
            </Text>
            <Text style={[styles.tableCell, { width: "8%", textAlign: "right" }, styles.cellBorderRight]}>
              {item.netWeightKg ? formatNumber(item.netWeightKg) : ""}
            </Text>
            <Text style={[styles.tableCell, { width: "8%", textAlign: "right" }, styles.cellBorderRight]}>
              {item.grossWeightKg ? formatNumber(item.grossWeightKg) : ""}
            </Text>
            <Text style={[styles.tableCell, { width: "7%" }]}>{item.packageNo || ""}</Text>
          </View>
        ))}
        {/* Totals row */}
        <View style={[styles.tableRow, { backgroundColor: "#fbeaec" }]}>
          <Text style={[styles.tableCell, { width: "62%", fontWeight: "bold", color: RED}, styles.cellBorderRight]}>
            Total
          </Text>
          <Text style={[styles.tableCell, { width: "8%" }, styles.cellBorderRight]}></Text>
          <Text style={[styles.tableCell, { width: "7%", textAlign: "right", fontWeight: "bold"}, styles.cellBorderRight]}>
            {formatNumber(totalCbm(items))}
          </Text>
          <Text style={[styles.tableCell, { width: "8%", textAlign: "right", fontWeight: "bold"}, styles.cellBorderRight]}>
            {formatNumber(totalNet(items))}
          </Text>
          <Text style={[styles.tableCell, { width: "8%", textAlign: "right", fontWeight: "bold"}, styles.cellBorderRight]}>
            {formatNumber(totalGross(items))}
          </Text>
          <Text style={[styles.tableCell, { width: "7%" }]}></Text>
        </View>
      </View>

      <View
        wrap={false}
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "flex-end",
          marginTop: 8,
        }}
      >
        <Text style={styles.origin}>
          Country of Origin (发件地国家): {data.countryOfOrigin || "CHINA"}
        </Text>
        <View>
          <Text style={styles.signatureCompany}>WASCO TRADING COMPANY</Text>
          <Text style={styles.signatureLine}>………………………………………..</Text>
        </View>
      </View>
      <Footer />
    </Page>
  );
}

// ---------- Router ----------

export function WascoPDFDocument({ data }: { data: DocumentData }) {
  return (
    <Document>
      {data.docType === "CI" ? (
        <CommercialInvoiceDoc data={data} />
      ) : data.docType === "PL" ? (
        <PackingListDoc data={data} />
      ) : (
        <StandardDoc data={data} />
      )}
    </Document>
  );
}

export function buildPdfDocumentForType(
  baseData: DocumentData,
  docType: DocumentType,
  docNumber: string
) {
  const data: DocumentData = { ...baseData, docType, docNumber };
  return <WascoPDFDocument data={data} />;
}
