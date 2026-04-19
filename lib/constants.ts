import type { ClientPreset } from "./types";

// Company + bank details come from environment variables so that this file can
// be safely committed to a public repository. See .env.example for the keys.
// All NEXT_PUBLIC_* values are embedded in the client bundle at build time and
// therefore available to PDF rendering in the browser.

export const WASCO_COMPANY = {
  name: process.env.NEXT_PUBLIC_COMPANY_NAME || "Your Company Name",
  addressLines: (
    process.env.NEXT_PUBLIC_COMPANY_ADDRESS ||
    "Your address line 1\nYour address line 2"
  ).split("\n"),
  phone: process.env.NEXT_PUBLIC_COMPANY_PHONE || "+00 000 0000000",
  website: process.env.NEXT_PUBLIC_COMPANY_WEBSITE || "www.example.com",
  bank: {
    name: process.env.NEXT_PUBLIC_BANK_NAME || "Your Bank Name",
    swift: process.env.NEXT_PUBLIC_BANK_SWIFT || "YOURSWIFT",
    beneficiary:
      process.env.NEXT_PUBLIC_BANK_BENEFICIARY || "Your Company Name",
    accountNumber:
      process.env.NEXT_PUBLIC_BANK_ACCOUNT || "0000000000000",
    country: process.env.NEXT_PUBLIC_BANK_COUNTRY || "Your Country",
    address: process.env.NEXT_PUBLIC_BANK_ADDRESS || "Your Bank Address",
    iban: process.env.NEXT_PUBLIC_BANK_IBAN || "XX00000000000000000000",
  },
};

export const DEFAULT_TERMS: Record<string, string[]> = {
  QT: [
    "Payment Terms : 100% T.T in advance .",
    "Lead time 20-25 working days after receive the payment.",
    "Shipping: LCL by sea .",
  ],
  NV: [
    "PAYMENT TERM: 100 % T/T IN ADVANCE .",
    "PRODUCTION TIME: per order +CFR.",
  ],
  PR: [
    "PAYMENT TERM: 100 % T/T IN ADVANCE .",
    "PRODUCTION TIME: per order +CFR.",
  ],
  CI: [],
  PL: [],
};

// Client presets are intentionally empty in the public codebase.
// Add real clients via the Clients page in the app — they persist in your
// local SQLite database (prisma/dev.db) which is gitignored.
export const CLIENT_PRESETS: ClientPreset[] = [];

export const COUNTRY_CODES = [
  { code: "KW", name: "Kuwait" },
  { code: "SA", name: "Saudi Arabia" },
  { code: "QA", name: "Qatar" },
  { code: "AE", name: "UAE" },
  { code: "OM", name: "Oman" },
  { code: "BH", name: "Bahrain" },
  { code: "JO", name: "Jordan" },
  { code: "IQ", name: "Iraq" },
  { code: "EG", name: "Egypt" },
  { code: "US", name: "USA" },
];

export const UNIT_OPTIONS = ["PCS", "M", "KG", "SET", "TON", "M2", "M3", "LOT"];
