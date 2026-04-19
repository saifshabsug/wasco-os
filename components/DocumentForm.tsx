"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { COUNTRY_CODES, DEFAULT_TERMS, UNIT_OPTIONS } from "@/lib/constants";
import { buildDocNumber, formatDateHuman } from "@/lib/numbering";
import type {
  DocumentData,
  DocumentType,
  LineItem,
} from "@/lib/types";
import { DOCUMENT_TYPES, DOCUMENT_TYPE_LABELS } from "@/lib/types";
import {
  ChevronDown,
  ChevronUp,
  Download,
  Eye,
  FileText,
  Package,
  Plus,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import { WascoPDFDocument } from "./PDFDocument";
import {
  peekNextDocNumberAction,
  saveDocumentAction,
} from "@/app/actions";

const PDFDownloadLink = dynamic(
  () => import("@react-pdf/renderer").then((mod) => mod.PDFDownloadLink),
  { ssr: false, loading: () => <span>Preparing PDF…</span> }
);

const PDFViewer = dynamic(
  () => import("@react-pdf/renderer").then((mod) => mod.PDFViewer),
  { ssr: false, loading: () => <div>Loading preview…</div> }
);

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

function emptyItem(): LineItem {
  return {
    id: uid(),
    description: "",
    quantity: 1,
    unit: "PCS",
    unitPrice: 0,
  };
}

async function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export type ClientOption = {
  id: string;
  name: string;
  countryCode: string;
  addresses: { label: string; lines: string[] }[];
  phones: string[];
  contacts: { name: string; role?: string }[];
};

export type SupplierOption = {
  id: string;
  name: string;
  city: string | null;
  country: string;
};

export type InitialDoc = {
  id: string;
  docType: DocumentType;
  docNumber: string;
  docDate: string; // ISO date
  expirationDate?: string;
  clientId: string;
  supplierId?: string;
  clientPrqRef?: string;
  clientPoRef?: string;
  countryCode: string;
  countryOfOrigin: string;
  miscCharges: number;
  termsConditions: string[];
  status: string;
  lineItems: LineItem[];
  clientSnapshot: DocumentData["client"];
};

export function DocumentForm({
  clients,
  suppliers,
  initialDoc,
  initialDocNumber,
}: {
  clients: ClientOption[];
  suppliers: SupplierOption[];
  initialDoc?: InitialDoc;
  initialDocNumber: string;
}) {
  const router = useRouter();

  const firstClient = clients[0];

  const [docType, setDocType] = useState<DocumentType>(
    initialDoc?.docType ?? "QT"
  );
  const [countryCode, setCountryCode] = useState(
    initialDoc?.countryCode ?? firstClient?.countryCode ?? "KW"
  );
  const [docDate, setDocDate] = useState<string>(
    initialDoc?.docDate ?? new Date().toISOString().slice(0, 10)
  );
  const [expirationDate, setExpirationDate] = useState<string>(
    initialDoc?.expirationDate ??
      (() => {
        const d = new Date();
        d.setDate(d.getDate() + 11);
        return d.toISOString().slice(0, 10);
      })()
  );
  const [clientPrqRef, setClientPrqRef] = useState(initialDoc?.clientPrqRef ?? "");
  const [clientPoRef, setClientPoRef] = useState(initialDoc?.clientPoRef ?? "");
  const [countryOfOrigin, setCountryOfOrigin] = useState(
    initialDoc?.countryOfOrigin ?? "CHINA"
  );

  const [clientId, setClientId] = useState<string>(
    initialDoc?.clientId ?? firstClient?.id ?? ""
  );
  const [supplierId, setSupplierId] = useState<string>(
    initialDoc?.supplierId ?? ""
  );

  // Snapshot (editable in the form; saved with the doc)
  const initialSnap: DocumentData["client"] =
    initialDoc?.clientSnapshot ??
    (firstClient
      ? {
          name: firstClient.name,
          addressLines: firstClient.addresses[0]?.lines ?? [],
          phone: firstClient.phones[0],
          contactPerson: firstClient.contacts[0]?.name,
        }
      : { name: "", addressLines: [] });
  const [clientName, setClientName] = useState(initialSnap.name);
  const [clientAddress, setClientAddress] = useState(
    (initialSnap.addressLines || []).join("\n")
  );
  const [clientPhone, setClientPhone] = useState(initialSnap.phone ?? "");
  const [clientContact, setClientContact] = useState(
    initialSnap.contactPerson ?? ""
  );

  const [lineItems, setLineItems] = useState<LineItem[]>(
    initialDoc?.lineItems.length ? initialDoc.lineItems : [emptyItem()]
  );
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const [miscCharges, setMiscCharges] = useState<number>(
    initialDoc?.miscCharges ?? 0
  );
  const [termsText, setTermsText] = useState<string>(
    (initialDoc?.termsConditions ?? DEFAULT_TERMS["QT"]).join("\n")
  );
  const [status, setStatus] = useState(initialDoc?.status ?? "draft");

  const [showPreview, setShowPreview] = useState(false);
  const [bundleBusy, setBundleBusy] = useState(false);
  const [saving, setSaving] = useState(false);

  // Doc number — for new docs, fetch from server on changes; for edits, keep fixed
  const [docNumber, setDocNumber] = useState<string>(initialDocNumber);

  useEffect(() => {
    if (initialDoc) return; // edit mode: number doesn't change
    let cancelled = false;
    peekNextDocNumberAction(docType, countryCode, docDate).then((n) => {
      if (!cancelled) setDocNumber(n);
    });
    return () => {
      cancelled = true;
    };
  }, [docType, docDate, countryCode, initialDoc]);

  useEffect(() => {
    if (initialDoc) return;
    setTermsText(DEFAULT_TERMS[docType].join("\n"));
  }, [docType, initialDoc]);

  // When user picks another client from dropdown, update snapshot fields
  useEffect(() => {
    if (!clientId) return;
    const found = clients.find((c) => c.id === clientId);
    if (!found) return;
    // Only refresh snapshot when clientId actually changes & we're not editing
    if (initialDoc?.clientId === clientId) return;
    setClientName(found.name);
    setClientAddress((found.addresses[0]?.lines ?? []).join("\n"));
    setClientPhone(found.phones[0] ?? "");
    setClientContact(found.contacts[0]?.name ?? "");
    if (!initialDoc) setCountryCode(found.countryCode);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clientId]);

  const currentClient = clients.find((c) => c.id === clientId);

  const baseData: DocumentData = useMemo(() => {
    const date = new Date(docDate);
    const expDate = expirationDate ? new Date(expirationDate) : undefined;
    return {
      docType,
      docNumber,
      docDate: formatDateHuman(date),
      expirationDate: expDate ? formatDateHuman(expDate) : undefined,
      clientPrqRef: clientPrqRef || undefined,
      clientPoRef: clientPoRef || undefined,
      client: {
        name: clientName,
        addressLines: clientAddress
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean),
        phone: clientPhone || undefined,
        contactPerson: clientContact || undefined,
      },
      lineItems,
      miscCharges: Number(miscCharges) || 0,
      termsConditions: termsText
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean),
      countryOfOrigin: countryOfOrigin || undefined,
    };
  }, [
    docType,
    docNumber,
    docDate,
    expirationDate,
    clientPrqRef,
    clientPoRef,
    clientName,
    clientAddress,
    clientPhone,
    clientContact,
    lineItems,
    miscCharges,
    termsText,
    countryOfOrigin,
  ]);

  function updateItem(id: string, patch: Partial<LineItem>) {
    setLineItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  }

  function removeItem(id: string) {
    setLineItems((prev) =>
      prev.length > 1 ? prev.filter((i) => i.id !== id) : prev
    );
    setExpandedItems((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }

  async function handleImage(id: string, file: File | null) {
    if (!file) {
      updateItem(id, { imageDataUrl: undefined });
      return;
    }
    const url = await fileToDataUrl(file);
    updateItem(id, { imageDataUrl: url });
  }

  function toggleExpand(id: string) {
    setExpandedItems((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function downloadAll() {
    setBundleBusy(true);
    try {
      const [{ default: JSZip }, { saveAs }, pdfModule] = await Promise.all([
        import("jszip"),
        import("file-saver"),
        import("@react-pdf/renderer"),
      ]);
      const zip = new JSZip();
      const date = new Date(docDate);
      const bundleLabel =
        `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, "0")}${String(date.getDate()).padStart(2, "0")}` +
        `_${countryCode}_${(clientName || "client").replace(/[^A-Za-z0-9]+/g, "_")}`;
      for (const t of DOCUMENT_TYPES) {
        const seq = 100; // placeholder; real bundling doesn't consume seqs
        const num = buildDocNumber(t, seq + 1, countryCode, date);
        const termsForType =
          DEFAULT_TERMS[t].length > 0 ? DEFAULT_TERMS[t] : baseData.termsConditions;
        const data: DocumentData = {
          ...baseData,
          docType: t,
          docNumber: num,
          termsConditions:
            t === baseData.docType ? baseData.termsConditions : termsForType,
        };
        const blob = await pdfModule
          .pdf(<WascoPDFDocument data={data} />)
          .toBlob();
        zip.file(
          `${num}_${DOCUMENT_TYPE_LABELS[t].replace(/\s+/g, "_")}.pdf`,
          blob
        );
      }
      const zipBlob = await zip.generateAsync({ type: "blob" });
      saveAs(zipBlob, `${bundleLabel}_bundle.zip`);
    } finally {
      setBundleBusy(false);
    }
  }

  async function onSave() {
    if (!clientId) {
      alert("Please select a client.");
      return;
    }
    if (!lineItems.some((li) => li.description.trim())) {
      alert("Please add at least one line item with a description.");
      return;
    }
    setSaving(true);
    try {
      const { id } = await saveDocumentAction({
        id: initialDoc?.id,
        docType,
        docDate: new Date(docDate),
        expirationDate: expirationDate ? new Date(expirationDate) : undefined,
        clientId,
        supplierId: supplierId || undefined,
        clientPrqRef: clientPrqRef || undefined,
        clientPoRef: clientPoRef || undefined,
        countryCode,
        countryOfOrigin: countryOfOrigin || "CHINA",
        miscCharges: Number(miscCharges) || 0,
        termsConditions: termsText
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean),
        clientSnapshot: baseData.client,
        status,
        lineItems: lineItems.map((li) => ({
          description: li.description,
          descriptionCn: li.descriptionCn,
          itemCode: li.itemCode,
          hsCode: li.hsCode,
          quantity: Number(li.quantity) || 0,
          unit: li.unit,
          unitPrice: Number(li.unitPrice) || 0,
          imageDataUrl: li.imageDataUrl,
          dimensionLxWxH: li.dimensionLxWxH,
          netWeightKg: li.netWeightKg,
          grossWeightKg: li.grossWeightKg,
          cbm: li.cbm,
          packageNo: li.packageNo,
        })),
        docNumber: initialDoc ? initialDoc.docNumber : docNumber,
      });
      router.push(`/documents/${id}`);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  const subtotal = lineItems.reduce(
    (s, i) => s + i.quantity * i.unitPrice,
    0
  );
  const grandTotal = subtotal + (Number(miscCharges) || 0);
  const showShippingHelp = docType === "CI" || docType === "PL";

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_minmax(0,900px)] gap-6">
      <div className="space-y-6">
        <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold">
            <FileText size={18} className="text-red-600" />
            Document Settings
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <label className="text-sm">
              <span className="mb-1 block font-medium">Document Type</span>
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value as DocumentType)}
                className="w-full rounded-md border border-zinc-300 px-3 py-2"
              >
                {DOCUMENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t} — {DOCUMENT_TYPE_LABELS[t]}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm">
              <span className="mb-1 block font-medium">Country Code</span>
              <select
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className="w-full rounded-md border border-zinc-300 px-3 py-2"
              >
                {COUNTRY_CODES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} — {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm">
              <span className="mb-1 block font-medium">Date</span>
              <input
                type="date"
                value={docDate}
                onChange={(e) => setDocDate(e.target.value)}
                className="w-full rounded-md border border-zinc-300 px-3 py-2"
              />
            </label>
            {docType === "QT" ? (
              <label className="text-sm">
                <span className="mb-1 block font-medium">Expiration Date</span>
                <input
                  type="date"
                  value={expirationDate}
                  onChange={(e) => setExpirationDate(e.target.value)}
                  className="w-full rounded-md border border-zinc-300 px-3 py-2"
                />
              </label>
            ) : (
              <label className="text-sm">
                <span className="mb-1 block font-medium">Country of Origin</span>
                <input
                  value={countryOfOrigin}
                  onChange={(e) => setCountryOfOrigin(e.target.value)}
                  className="w-full rounded-md border border-zinc-300 px-3 py-2"
                />
              </label>
            )}
            {docType === "QT" ? (
              <label className="text-sm col-span-2">
                <span className="mb-1 block font-medium">
                  Client PRQ Reference
                </span>
                <input
                  value={clientPrqRef}
                  onChange={(e) => setClientPrqRef(e.target.value)}
                  placeholder="PRQ_195572"
                  className="w-full rounded-md border border-zinc-300 px-3 py-2"
                />
              </label>
            ) : (
              <label className="text-sm col-span-2">
                <span className="mb-1 block font-medium">Client PO Reference</span>
                <input
                  value={clientPoRef}
                  onChange={(e) => setClientPoRef(e.target.value)}
                  placeholder="51-007855-1"
                  className="w-full rounded-md border border-zinc-300 px-3 py-2"
                />
              </label>
            )}
            <label className="text-sm col-span-2">
              <span className="mb-1 block font-medium">Status</span>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-md border border-zinc-300 px-3 py-2"
              >
                <option value="draft">Draft</option>
                <option value="sent">Sent</option>
                <option value="approved">Approved</option>
                <option value="paid">Paid</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </label>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-red-50 p-3 text-sm">
            <div>
              <div className="text-xs uppercase tracking-wide text-red-700">
                Document number
              </div>
              <div className="font-mono text-base font-semibold text-red-700">
                {docNumber}
              </div>
            </div>
            {initialDoc ? (
              <span className="text-xs text-zinc-500">Editing — number fixed</span>
            ) : (
              <span className="text-xs text-zinc-500">
                Will be consumed on save
              </span>
            )}
          </div>
        </section>

        <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold">Client</h2>
          <label className="text-sm block mb-3">
            <span className="mb-1 block font-medium">Choose client</span>
            <select
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              className="w-full rounded-md border border-zinc-300 px-3 py-2"
            >
              {clients.length === 0 ? (
                <option value="">— No clients yet, add one first —</option>
              ) : null}
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          {currentClient && currentClient.addresses.length > 1 ? (
            <label className="text-sm block mb-3">
              <span className="mb-1 block font-medium">Address variant</span>
              <select
                onChange={(e) => {
                  const addr = currentClient.addresses.find(
                    (a) => a.label === e.target.value
                  );
                  if (addr) setClientAddress(addr.lines.join("\n"));
                }}
                className="w-full rounded-md border border-zinc-300 px-3 py-2"
                defaultValue={currentClient.addresses[0].label}
              >
                {currentClient.addresses.map((a) => (
                  <option key={a.label} value={a.label}>
                    {a.label}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          <label className="text-sm block mb-3">
            <span className="mb-1 block font-medium">Name (printed)</span>
            <input
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              className="w-full rounded-md border border-zinc-300 px-3 py-2"
            />
          </label>
          <label className="text-sm block mb-3">
            <span className="mb-1 block font-medium">Contact Person</span>
            <input
              value={clientContact}
              onChange={(e) => setClientContact(e.target.value)}
              placeholder="e.g. Mr. John Smith"
              className="w-full rounded-md border border-zinc-300 px-3 py-2"
            />
          </label>
          <label className="text-sm block mb-3">
            <span className="mb-1 block font-medium">
              Address (one line per row)
            </span>
            <textarea
              value={clientAddress}
              onChange={(e) => setClientAddress(e.target.value)}
              rows={4}
              className="w-full rounded-md border border-zinc-300 px-3 py-2 font-mono text-sm"
            />
          </label>
          <label className="text-sm block">
            <span className="mb-1 block font-medium">Phone</span>
            <input
              value={clientPhone}
              onChange={(e) => setClientPhone(e.target.value)}
              className="w-full rounded-md border border-zinc-300 px-3 py-2"
            />
          </label>
        </section>

        <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
          <h2 className="mb-3 text-lg font-semibold">Supplier (internal only)</h2>
          <p className="mb-3 text-xs text-zinc-500">
            Linking the main supplier unlocks per-order profit tracking. Not printed on the PDF.
          </p>
          <select
            value={supplierId}
            onChange={(e) => setSupplierId(e.target.value)}
            className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
          >
            <option value="">— Not set —</option>
            {suppliers.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} {s.city ? `· ${s.city}` : ""} · {s.country}
              </option>
            ))}
          </select>
        </section>

        <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Line Items</h2>
            <button
              type="button"
              onClick={() => setLineItems((p) => [...p, emptyItem()])}
              className="flex items-center gap-1 rounded-md border border-zinc-300 px-3 py-1.5 text-sm hover:bg-zinc-50"
            >
              <Plus size={14} /> Add item
            </button>
          </div>
          {showShippingHelp ? (
            <p className="mb-3 rounded-md bg-amber-50 p-2 text-xs text-amber-800">
              Commercial Invoice &amp; Packing List need shipping details. Expand
              each item to fill HS code, Chinese description, dimensions,
              weights, and package number.
            </p>
          ) : null}
          <div className="space-y-4">
            {lineItems.map((item, idx) => {
              const expanded = expandedItems.has(item.id);
              return (
                <div
                  key={item.id}
                  className="rounded-lg border border-zinc-200 bg-zinc-50 p-3"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase text-zinc-600">
                      Item #{idx + 1}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => toggleExpand(item.id)}
                        className="flex items-center gap-1 rounded px-2 py-1 text-xs text-zinc-600 hover:bg-white"
                      >
                        {expanded ? (
                          <ChevronUp size={12} />
                        ) : (
                          <ChevronDown size={12} />
                        )}
                        Shipping details
                      </button>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="rounded p-1 text-zinc-500 hover:bg-red-100 hover:text-red-700"
                        disabled={lineItems.length === 1}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-6 gap-2">
                    <label className="col-span-2 text-xs">
                      <span className="mb-1 block font-medium">Item code</span>
                      <input
                        value={item.itemCode || ""}
                        onChange={(e) =>
                          updateItem(item.id, { itemCode: e.target.value })
                        }
                        placeholder="03030474 | 950"
                        className="w-full rounded border border-zinc-300 px-2 py-1.5 font-mono text-xs"
                      />
                    </label>
                    <label className="col-span-4 text-xs">
                      <span className="mb-1 block font-medium">
                        Description (English)
                      </span>
                      <input
                        value={item.description}
                        onChange={(e) =>
                          updateItem(item.id, { description: e.target.value })
                        }
                        placeholder="e.g. Wheel, Frictional Wheel..."
                        className="w-full rounded border border-zinc-300 px-2 py-1.5 text-xs"
                      />
                    </label>
                    <label className="col-span-1 text-xs">
                      <span className="mb-1 block font-medium">Qty</span>
                      <input
                        type="number"
                        step="1"
                        value={item.quantity}
                        onChange={(e) =>
                          updateItem(item.id, {
                            quantity: Number(e.target.value),
                          })
                        }
                        className="w-full rounded border border-zinc-300 px-2 py-1.5 text-xs"
                      />
                    </label>
                    <label className="col-span-1 text-xs">
                      <span className="mb-1 block font-medium">Unit</span>
                      <select
                        value={item.unit}
                        onChange={(e) =>
                          updateItem(item.id, { unit: e.target.value })
                        }
                        className="w-full rounded border border-zinc-300 px-2 py-1.5 text-xs"
                      >
                        {UNIT_OPTIONS.map((u) => (
                          <option key={u}>{u}</option>
                        ))}
                      </select>
                    </label>
                    <label className="col-span-2 text-xs">
                      <span className="mb-1 block font-medium">
                        Unit Price (USD)
                      </span>
                      <input
                        type="number"
                        step="0.01"
                        value={item.unitPrice}
                        onChange={(e) =>
                          updateItem(item.id, {
                            unitPrice: Number(e.target.value),
                          })
                        }
                        className="w-full rounded border border-zinc-300 px-2 py-1.5 text-xs"
                      />
                    </label>
                    <div className="col-span-2 text-xs">
                      <span className="mb-1 block font-medium">Amount</span>
                      <div className="rounded border border-zinc-200 bg-white px-2 py-1.5 text-xs font-mono">
                        $ {(item.quantity * item.unitPrice).toFixed(2)}
                      </div>
                    </div>
                    <label className="col-span-6 text-xs">
                      <span className="mb-1 block font-medium">
                        Product Image (shown on PDF)
                      </span>
                      <div className="flex items-center gap-2">
                        <label className="flex cursor-pointer items-center gap-1 rounded border border-zinc-300 px-3 py-1.5 text-xs hover:bg-white">
                          <Upload size={12} />
                          {item.imageDataUrl ? "Replace" : "Upload"}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleImage(item.id, e.target.files?.[0] ?? null)
                            }
                          />
                        </label>
                        {item.imageDataUrl ? (
                          <>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={item.imageDataUrl}
                              alt="preview"
                              className="h-10 w-10 rounded border object-cover"
                            />
                            <button
                              type="button"
                              onClick={() => handleImage(item.id, null)}
                              className="text-xs text-red-600 underline"
                            >
                              Remove
                            </button>
                          </>
                        ) : null}
                      </div>
                    </label>
                  </div>

                  {expanded ? (
                    <div className="mt-3 grid grid-cols-6 gap-2 rounded-md border border-zinc-200 bg-white p-3">
                      <div className="col-span-6 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
                        <Package size={12} /> Shipping / Export Details
                      </div>
                      <label className="col-span-3 text-xs">
                        <span className="mb-1 block font-medium">
                          Description (Chinese)
                        </span>
                        <input
                          value={item.descriptionCn || ""}
                          onChange={(e) =>
                            updateItem(item.id, {
                              descriptionCn: e.target.value,
                            })
                          }
                          placeholder="e.g. 摩擦轮"
                          className="w-full rounded border border-zinc-300 px-2 py-1.5 text-xs"
                        />
                      </label>
                      <label className="col-span-3 text-xs">
                        <span className="mb-1 block font-medium">
                          HS Code 海关编码
                        </span>
                        <input
                          value={item.hsCode || ""}
                          onChange={(e) =>
                            updateItem(item.id, { hsCode: e.target.value })
                          }
                          placeholder="841370999000"
                          className="w-full rounded border border-zinc-300 px-2 py-1.5 font-mono text-xs"
                        />
                      </label>
                      <label className="col-span-3 text-xs">
                        <span className="mb-1 block font-medium">
                          Dimension L x W x H (cm)
                        </span>
                        <input
                          value={item.dimensionLxWxH || ""}
                          onChange={(e) =>
                            updateItem(item.id, {
                              dimensionLxWxH: e.target.value,
                            })
                          }
                          placeholder="120 x 80 x 40"
                          className="w-full rounded border border-zinc-300 px-2 py-1.5 text-xs"
                        />
                      </label>
                      <label className="col-span-1 text-xs">
                        <span className="mb-1 block font-medium">CBM</span>
                        <input
                          type="number"
                          step="0.001"
                          value={item.cbm ?? ""}
                          onChange={(e) =>
                            updateItem(item.id, {
                              cbm:
                                e.target.value === ""
                                  ? undefined
                                  : Number(e.target.value),
                            })
                          }
                          className="w-full rounded border border-zinc-300 px-2 py-1.5 text-xs"
                        />
                      </label>
                      <label className="col-span-1 text-xs">
                        <span className="mb-1 block font-medium">N.W. (kg)</span>
                        <input
                          type="number"
                          step="0.01"
                          value={item.netWeightKg ?? ""}
                          onChange={(e) =>
                            updateItem(item.id, {
                              netWeightKg:
                                e.target.value === ""
                                  ? undefined
                                  : Number(e.target.value),
                            })
                          }
                          className="w-full rounded border border-zinc-300 px-2 py-1.5 text-xs"
                        />
                      </label>
                      <label className="col-span-1 text-xs">
                        <span className="mb-1 block font-medium">G.W. (kg)</span>
                        <input
                          type="number"
                          step="0.01"
                          value={item.grossWeightKg ?? ""}
                          onChange={(e) =>
                            updateItem(item.id, {
                              grossWeightKg:
                                e.target.value === ""
                                  ? undefined
                                  : Number(e.target.value),
                            })
                          }
                          className="w-full rounded border border-zinc-300 px-2 py-1.5 text-xs"
                        />
                      </label>
                      <label className="col-span-3 text-xs">
                        <span className="mb-1 block font-medium">Package No</span>
                        <input
                          value={item.packageNo || ""}
                          onChange={(e) =>
                            updateItem(item.id, { packageNo: e.target.value })
                          }
                          placeholder="Pkg 1 / 3"
                          className="w-full rounded border border-zinc-300 px-2 py-1.5 text-xs"
                        />
                      </label>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
          <div className="mt-4 flex items-center justify-end gap-3 border-t border-zinc-200 pt-3">
            <label className="text-sm">
              <span className="mr-2 font-medium">Misc Charges (USD):</span>
              <input
                type="number"
                step="0.01"
                value={miscCharges}
                onChange={(e) => setMiscCharges(Number(e.target.value))}
                className="w-28 rounded border border-zinc-300 px-2 py-1 text-right"
              />
            </label>
          </div>
          <div className="mt-2 flex flex-col items-end text-sm">
            <div>Subtotal: ${subtotal.toFixed(2)}</div>
            <div className="font-semibold text-red-700">
              Grand Total: ${grandTotal.toFixed(2)}
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
          <h2 className="mb-3 text-lg font-semibold">Terms &amp; Conditions</h2>
          <textarea
            value={termsText}
            onChange={(e) => setTermsText(e.target.value)}
            rows={5}
            className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm font-mono"
          />
        </section>

        <section className="sticky bottom-4 z-10 flex flex-wrap items-center gap-3 rounded-xl border border-zinc-200 bg-white p-4 shadow-lg">
          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            className="flex items-center gap-2 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
          >
            <Save size={16} />
            {saving ? "Saving…" : initialDoc ? "Update document" : "Save document"}
          </button>
          <button
            type="button"
            onClick={() => setShowPreview((p) => !p)}
            className="flex items-center gap-2 rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium hover:bg-zinc-50"
          >
            <Eye size={16} /> {showPreview ? "Hide" : "Show"} preview
          </button>
          <PDFDownloadLink
            document={<WascoPDFDocument data={baseData} />}
            fileName={`${docNumber}.pdf`}
            className="flex items-center gap-2 rounded-md border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
          >
            <Download size={16} /> Download ({docType})
          </PDFDownloadLink>
          <button
            type="button"
            onClick={downloadAll}
            disabled={bundleBusy}
            className="flex items-center gap-2 rounded-md border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-60"
          >
            <Download size={16} />
            {bundleBusy ? "Bundling…" : "All 5 as ZIP"}
          </button>
        </section>
      </div>

      {showPreview ? (
        <div className="xl:sticky xl:top-4 xl:h-[calc(100vh-2rem)]">
          <div className="h-[900px] xl:h-full overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
            <PDFViewer width="100%" height="100%" showToolbar={false}>
              <WascoPDFDocument data={baseData} />
            </PDFViewer>
          </div>
        </div>
      ) : null}
    </div>
  );
}
