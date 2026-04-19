import "server-only";
import { runStructured } from "./claude";

export type SourcingCandidate = {
  archetype: string; // e.g. "Mid-size Guangdong valve manufacturer"
  region: string;
  platformsToCheck: string[];
  specsToAskFor: string[];
  estimatedPriceRange: string;
  leadTimeEstimate: string;
  moqEstimate: string;
  dueDiligenceSteps: string[];
  redFlagsToWatch: string[];
};

export type SourcingPlan = {
  targetProduct: string;
  normalizedSpec: string;
  hsCodeHypothesis: string | null;
  mainlandRegions: string[];
  searchQueries: {
    platform: string; // "Alibaba" | "1688" | "Made-in-China" | "Taobao"
    query: string;
    language: "english" | "chinese";
  }[];
  candidateArchetypes: SourcingCandidate[];
  negotiationTips: string[];
  qualityGates: string[];
  totalEstimatedPriceRange: string;
};

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    targetProduct: { type: "string" },
    normalizedSpec: { type: "string" },
    hsCodeHypothesis: { type: ["string", "null"] },
    mainlandRegions: { type: "array", items: { type: "string" } },
    searchQueries: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          platform: { type: "string" },
          query: { type: "string" },
          language: { type: "string", enum: ["english", "chinese"] },
        },
        required: ["platform", "query", "language"],
      },
    },
    candidateArchetypes: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          archetype: { type: "string" },
          region: { type: "string" },
          platformsToCheck: { type: "array", items: { type: "string" } },
          specsToAskFor: { type: "array", items: { type: "string" } },
          estimatedPriceRange: { type: "string" },
          leadTimeEstimate: { type: "string" },
          moqEstimate: { type: "string" },
          dueDiligenceSteps: { type: "array", items: { type: "string" } },
          redFlagsToWatch: { type: "array", items: { type: "string" } },
        },
        required: [
          "archetype",
          "region",
          "platformsToCheck",
          "specsToAskFor",
          "estimatedPriceRange",
          "leadTimeEstimate",
          "moqEstimate",
          "dueDiligenceSteps",
          "redFlagsToWatch",
        ],
      },
    },
    negotiationTips: { type: "array", items: { type: "string" } },
    qualityGates: { type: "array", items: { type: "string" } },
    totalEstimatedPriceRange: { type: "string" },
  },
  required: [
    "targetProduct",
    "normalizedSpec",
    "hsCodeHypothesis",
    "mainlandRegions",
    "searchQueries",
    "candidateArchetypes",
    "negotiationTips",
    "qualityGates",
    "totalEstimatedPriceRange",
  ],
};

const SYSTEM = `You are a senior China-sourcing strategist for Wasco Trading Company, an
importer of industrial equipment (primarily AAC production-line machinery and
parts) from China to the Gulf region. You help the operator plan a sourcing
search BEFORE they spend hours on Alibaba, 1688, Made-in-China, and Taobao.

For any target product the user describes, return a structured plan:
- Normalize the spec into a clear technical description
- Suggest the likely HS Code (if industrial-machinery related, best guess)
- List the Chinese mainland regions where this item is typically made (Guangdong / Zhejiang / Jiangsu / Shandong / etc)
- Generate search queries tailored per platform:
  * Alibaba + Made-in-China → English queries
  * 1688 + Taobao → Simplified Chinese queries
- Describe 3-5 "candidate archetypes" of suppliers to look for (not real names, but the profile). Each with:
  * Typical region, platforms where you'd find them, the exact specs you should ask them for
  * Estimated price range in USD, typical MOQ, lead time
  * Due diligence steps specific to this product category
  * Red flags to watch that are unique to this category
- Negotiation tips specific to this category
- Quality gates (what must be verified before payment)
- Total estimated price range for the whole search

Be specific and practical. Assume the reader already knows how to contact
suppliers — your job is the strategy, not basics.`;

export async function generateSourcingPlan(input: {
  targetProduct: string;
  quantity?: string;
  destination?: string;
  budget?: string;
  extraConstraints?: string;
}): Promise<SourcingPlan> {
  const userText = `Target product: ${input.targetProduct}
${input.quantity ? `Quantity needed: ${input.quantity}\n` : ""}${input.destination ? `Destination: ${input.destination}\n` : ""}${input.budget ? `Budget hint: ${input.budget}\n` : ""}${input.extraConstraints ? `Constraints: ${input.extraConstraints}\n` : ""}
Generate the sourcing plan. Return JSON matching the schema.`;

  return runStructured<SourcingPlan>({
    system: SYSTEM,
    user: [userText],
    schema: SCHEMA,
    maxTokens: 4096,
  });
}
