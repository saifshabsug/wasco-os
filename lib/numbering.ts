import type { DocumentType } from "./types";

const STORAGE_KEY = "wasco_doc_sequences_v1";

type SequenceState = Record<string, number>;

function readState(): SequenceState {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SequenceState) : {};
  } catch {
    return {};
  }
}

function writeState(state: SequenceState) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function formatDateForDocNumber(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}${m}${d}`;
}

export function formatDateHuman(date: Date): string {
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  const d = String(date.getDate()).padStart(2, "0");
  return `${d}-${months[date.getMonth()]}-${String(date.getFullYear()).slice(-2)}`;
}

export function buildDocNumber(
  docType: DocumentType,
  sequence: number,
  countryCode: string,
  date: Date = new Date()
): string {
  const seq = String(sequence).padStart(3, "0");
  return `${formatDateForDocNumber(date)}${docType}${seq}${countryCode}`;
}

export function peekNextSequence(docType: DocumentType): number {
  const state = readState();
  return (state[docType] ?? 100) + 1;
}

export function consumeNextSequence(docType: DocumentType): number {
  const state = readState();
  const next = (state[docType] ?? 100) + 1;
  state[docType] = next;
  writeState(state);
  return next;
}

export function resetSequences() {
  writeState({});
}
