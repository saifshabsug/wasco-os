import "server-only";
import { runStructured } from "./claude";
import type { SupplierRecord } from "../data/suppliers";

export type RiskAnalysis = {
  score: number; // 0-100, higher = riskier
  trustLevel: "trusted" | "cautious" | "unknown" | "blocked";
  recommendation: "proceed" | "proceed_with_caution" | "request_more_info" | "avoid";
  greenFlags: string[];
  redFlags: string[];
  rationale: string;
  questionsToAsk: string[];
};

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    score: { type: "integer" },
    trustLevel: {
      type: "string",
      enum: ["trusted", "cautious", "unknown", "blocked"],
    },
    recommendation: {
      type: "string",
      enum: [
        "proceed",
        "proceed_with_caution",
        "request_more_info",
        "avoid",
      ],
    },
    greenFlags: { type: "array", items: { type: "string" } },
    redFlags: { type: "array", items: { type: "string" } },
    rationale: { type: "string" },
    questionsToAsk: { type: "array", items: { type: "string" } },
  },
  required: [
    "score",
    "trustLevel",
    "recommendation",
    "greenFlags",
    "redFlags",
    "rationale",
    "questionsToAsk",
  ],
};

const SYSTEM = `You are a China-sourcing due-diligence analyst for Wasco Trading Company, a
company importing industrial AAC (Autoclaved Aerated Concrete) production-line
equipment from Chinese suppliers to the Gulf region. Your job is to evaluate a
Chinese supplier BEFORE any significant payment is made, and flag warning signs
that correlate with fraud or low quality in the China-to-Gulf industrial trade.

Signals that INCREASE risk (weight heavily):
- Price significantly below market average for the same item
- Supplier agrees too readily to aggressive price cuts
- Claims ability to provide "everything" across unrelated categories
- No real photos of manufacturing facility / inventory
- No business license / registration documents provided
- Very short chat history or very recent WeChat account
- Refuses video calls or factory inspection
- Asks for unusual payment methods (crypto, personal accounts)

Signals that DECREASE risk:
- Response speed and accuracy in technical questions
- Clear, consistent pricing aligned with market
- Real photos of products in the supplier's facility
- Business license / company registration shared
- Long-standing relationship or positive historical transactions
- Willing to do video calls and accept third-party inspection
- Deals through bank transfer or Alipay/WeChat Pay (business accounts)

Score 0-100 where 0 = very low risk, 100 = very high risk.
- 0-25: trusted
- 26-50: cautious
- 51-75: request more info
- 76-100: avoid

Be honest, specific, and grounded in the data provided. If information is
missing, state it and ask for it in questionsToAsk.`;

export async function analyzeSupplier(
  supplier: SupplierRecord,
  extraContext?: string
): Promise<RiskAnalysis> {
  const payload = {
    name: supplier.name,
    city: supplier.city,
    country: supplier.country,
    wechatId: supplier.wechatId,
    whatsapp: supplier.whatsapp,
    email: supplier.email,
    specialties: supplier.specialties,
    trustLevel: supplier.trustLevel,
    existingRiskScore: supplier.riskScore,
    notes: supplier.notes,
  };
  const userText = `Analyze this supplier for risk before Wasco transfers them any money.

=== Supplier profile ===
${JSON.stringify(payload, null, 2)}

${extraContext ? `=== Additional context (chat summaries, deal history, etc.) ===\n${extraContext}\n` : ""}
Return a JSON object matching the schema. Be specific — cite actual fields from
the profile in your flags and rationale.`;

  return runStructured<RiskAnalysis>({
    system: SYSTEM,
    user: [userText],
    schema: SCHEMA,
  });
}
