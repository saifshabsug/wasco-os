import "server-only";
import { runStructured, runText } from "./claude";

export type ChatExtraction = {
  summary: string;
  detectedLanguage: string;
  participants: string[];
  products: {
    name: string;
    spec: string | null;
    quantity: string | null;
    unitPrice: string | null;
  }[];
  agreements: string[];
  openQuestions: string[];
  risksFlags: string[];
  suggestedNextSteps: string[];
};

const EXTRACTION_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    summary: { type: "string" },
    detectedLanguage: { type: "string" },
    participants: { type: "array", items: { type: "string" } },
    products: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          name: { type: "string" },
          spec: { type: ["string", "null"] },
          quantity: { type: ["string", "null"] },
          unitPrice: { type: ["string", "null"] },
        },
        required: ["name", "spec", "quantity", "unitPrice"],
      },
    },
    agreements: { type: "array", items: { type: "string" } },
    openQuestions: { type: "array", items: { type: "string" } },
    risksFlags: { type: "array", items: { type: "string" } },
    suggestedNextSteps: { type: "array", items: { type: "string" } },
  },
  required: [
    "summary",
    "detectedLanguage",
    "participants",
    "products",
    "agreements",
    "openQuestions",
    "risksFlags",
    "suggestedNextSteps",
  ],
};

const EXTRACTION_SYSTEM = `You are analyzing a chat log between Wasco Trading and a Chinese supplier
(typically on WeChat or WhatsApp, often partly in Chinese). Extract structured
facts and produce a usable summary.

Guidelines:
- Translate Chinese to English in the summary, but keep original product names / model numbers.
- participants: just the names/handles you can see.
- products: every product discussed. Note spec, qty, unit price if mentioned; null if not.
- agreements: clear commitments or confirmations ("we agreed 30-day lead time", "payment 30% advance").
- openQuestions: things still unresolved that Wasco should follow up on.
- risksFlags: things that look risky or inconsistent (sudden price drops, vague answers, missing docs).
- suggestedNextSteps: concrete actions Wasco should take next.
Be precise. If you don't know something, leave it blank or null — do not invent.`;

export async function extractChatFacts(
  rawContent: string
): Promise<ChatExtraction> {
  const truncated = rawContent.slice(0, 60_000); // safety
  return runStructured<ChatExtraction>({
    system: EXTRACTION_SYSTEM,
    user: [`Chat log:\n\n${truncated}`],
    schema: EXTRACTION_SCHEMA,
    maxTokens: 4096,
  });
}

const SEARCH_SYSTEM = `You are a semantic search assistant over Wasco Trading's archived supplier
chat history. The user will give you a query and up to N chat excerpts. Return a
concise answer citing the relevant chat archive IDs. If you don't have enough
information, say so honestly.

Return your answer as markdown with:
- A short direct answer at the top
- Bullet-point evidence citing [archive-id-short] tags
- Follow-up questions Wasco might ask suppliers based on what you found`;

export async function answerChatQuery(input: {
  query: string;
  excerpts: {
    archiveId: string;
    title: string;
    supplierName: string | null;
    rawExcerpt: string;
  }[];
}): Promise<string> {
  const corpus = input.excerpts
    .map(
      (e) =>
        `[${e.archiveId.slice(-6)}] ${e.title}${e.supplierName ? ` (supplier: ${e.supplierName})` : ""}\n${e.rawExcerpt.slice(0, 6000)}`
    )
    .join("\n\n---\n\n");

  return runText({
    system: SEARCH_SYSTEM,
    user: [
      `Query: ${input.query}\n\n=== Chat excerpts ===\n\n${corpus}\n\n=== End ===\n\nAnswer the query using only these excerpts.`,
    ],
    maxTokens: 1500,
  });
}
