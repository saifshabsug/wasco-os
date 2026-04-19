import "server-only";
import { runStructured } from "./claude";

export type ExtractedTransaction = {
  date: string; // ISO YYYY-MM-DD
  amount: number;
  currency: string;
  direction: "in" | "out";
  counterparty: string | null;
  reference: string | null;
  description: string | null;
  rawText: string | null;
};

export type BankOcrResult = {
  transactions: ExtractedTransaction[];
  confidence: "high" | "medium" | "low";
  notes: string;
};

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    transactions: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          date: { type: "string" },
          amount: { type: "number" },
          currency: { type: "string" },
          direction: { type: "string", enum: ["in", "out"] },
          counterparty: { type: ["string", "null"] },
          reference: { type: ["string", "null"] },
          description: { type: ["string", "null"] },
          rawText: { type: ["string", "null"] },
        },
        required: [
          "date",
          "amount",
          "currency",
          "direction",
          "counterparty",
          "reference",
          "description",
          "rawText",
        ],
      },
    },
    confidence: { type: "string", enum: ["high", "medium", "low"] },
    notes: { type: "string" },
  },
  required: ["transactions", "confidence", "notes"],
};

const SYSTEM = `You are an OCR and financial-data extraction assistant for a small trading
company. You will receive a photo or scan of a bank statement. Extract every
transaction you can read and return it as structured JSON.

Direction rules:
- "in": money received by the account owner (credit, deposit, incoming transfer)
- "out": money sent from the account owner (debit, withdrawal, outgoing transfer)

Guidelines:
- Dates must be ISO format YYYY-MM-DD. If year missing, use the most recent plausible year.
- Amounts must be positive numbers. Never include currency symbols in the number.
- If the currency is unclear, set it to "USD" and mention in notes.
- counterparty = the other party's name (if visible)
- reference = bank reference / transaction ID (if visible)
- description = any memo / payment reference line
- rawText = the raw line as it appears on the statement, helpful for the user to verify
- If the image is unreadable or not a bank statement, return transactions=[] with confidence="low" and notes explaining.`;

export async function extractTransactionsFromImage(params: {
  base64: string;
  mediaType: "image/jpeg" | "image/png" | "image/webp";
}): Promise<BankOcrResult> {
  return runStructured<BankOcrResult>({
    system: SYSTEM,
    user: [
      {
        type: "image",
        mediaType: params.mediaType,
        base64: params.base64,
      },
      {
        type: "text",
        text: "Extract every transaction from this bank statement image. Return JSON matching the schema.",
      },
    ],
    schema: SCHEMA,
    maxTokens: 8192,
  });
}
