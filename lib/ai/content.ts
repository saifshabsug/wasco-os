import "server-only";
import { runStructured, runText } from "./claude";

export type LinkedInPost = {
  hookLine: string;
  body: string;
  callToAction: string;
  suggestedHashtags: string[];
  characterCount: number;
};

const LINKEDIN_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    hookLine: { type: "string" },
    body: { type: "string" },
    callToAction: { type: "string" },
    suggestedHashtags: { type: "array", items: { type: "string" } },
    characterCount: { type: "integer" },
  },
  required: [
    "hookLine",
    "body",
    "callToAction",
    "suggestedHashtags",
    "characterCount",
  ],
};

const LINKEDIN_SYSTEM = `You are writing LinkedIn posts for Wasco Trading Company, a niche sourcing
specialist delivering custom AAC (Autoclaved Aerated Concrete) production lines
and industrial machinery from China to Gulf manufacturers. The audience is
Maintenance Managers, Plant Managers, and owners of AAC block factories in the
Gulf and surrounding regions.

Voice:
- Technical and grounded (specific numbers, specific problems, not marketing fluff)
- Hard-earned expertise, not hype
- First-person singular ("I") — these are posts from the operator, not corporate voice
- English primary; occasional Arabic-friendly phrasing is fine but don't force it

Structure:
- hookLine: 1 sentence that stops the scroll. Ideally specific, counter-intuitive, or personal.
- body: 3-6 short paragraphs. Use 1-line paragraphs with whitespace — LinkedIn rewards scannable posts.
- callToAction: soft, specific. Not "DM me" — invite dialogue ("curious how others handle this in 45°C summers — reply below").
- suggestedHashtags: 3-5. Include #AAC, industry hashtags, and one geographic.
- characterCount: approximate character count of body+hook+cta (LinkedIn soft limit ~3000).

Avoid:
- Generic business jargon ("synergy", "leveraging", "cutting-edge")
- Over-promising or sales pitches
- Emojis unless tightly on-topic (single ⚙️ or 🧱 OK; otherwise skip)`;

export async function draftLinkedInPost(input: {
  angle: string;
  caseStudyContext?: string;
  language?: string;
}): Promise<LinkedInPost> {
  return runStructured<LinkedInPost>({
    system: LINKEDIN_SYSTEM,
    user: [
      `Draft a LinkedIn post.

Angle/topic: ${input.angle}
Language: ${input.language ?? "English"}
${input.caseStudyContext ? `\nRelated case study context:\n${input.caseStudyContext}\n` : ""}
Return JSON matching the schema.`,
    ],
    schema: LINKEDIN_SCHEMA,
    maxTokens: 2048,
  });
}

const COLD_EMAIL_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    subject: { type: "string" },
    body: { type: "string" },
    personalizeFirstLine: { type: "string" },
    followUp1: { type: "string" },
    followUp2: { type: "string" },
  },
  required: ["subject", "body", "personalizeFirstLine", "followUp1", "followUp2"],
};

export type ColdEmail = {
  subject: string;
  body: string;
  personalizeFirstLine: string;
  followUp1: string;
  followUp2: string;
};

const COLD_EMAIL_SYSTEM = `You are writing cold outreach emails on behalf of Wasco Trading Company's
owner Waseem, targeting Maintenance Managers and Plant Managers of AAC block
factories in the Gulf. The goal is to spark a reply — not to close.

Voice:
- Concise. Subject ≤50 chars. Body ≤130 words.
- Specific technical hook that proves domain expertise (mention actual failure modes like thermal trips, autoclave cycle drift, IP54→IP55).
- One soft ask only.
- No attachments mentioned, no emojis.

Return five pieces:
- subject: the subject line.
- body: full email body, ready to send. Include {{FIRST_NAME}} and {{COMPANY}} placeholders where relevant.
- personalizeFirstLine: a template for a line tied to the recipient's specific situation.
- followUp1: short (50 words max) follow-up email for ~5 days later if no reply.
- followUp2: even shorter final follow-up.`;

export async function draftColdEmail(input: {
  recipientRole: string;
  recipientCountry: string;
  productAngle: string;
  caseStudyContext?: string;
}): Promise<ColdEmail> {
  return runStructured<ColdEmail>({
    system: COLD_EMAIL_SYSTEM,
    user: [
      `Draft a cold email sequence.

Recipient role: ${input.recipientRole}
Recipient country: ${input.recipientCountry}
Product angle: ${input.productAngle}
${input.caseStudyContext ? `\nCase study to cite:\n${input.caseStudyContext}\n` : ""}
Return JSON matching the schema.`,
    ],
    schema: COLD_EMAIL_SCHEMA,
    maxTokens: 2048,
  });
}

const LEAD_SCORING_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    score: { type: "integer" },
    summary: { type: "string" },
    recommendedAction: { type: "string" },
  },
  required: ["score", "summary", "recommendedAction"],
};

const LEAD_SCORING_SYSTEM = `You are scoring an inbound lead for Wasco Trading. Wasco sells custom AAC
production lines and industrial machinery from China to Gulf manufacturers. Not
every inbound is a real buyer — some are students, competitors, or spam. A good
lead is: (a) a real decision-maker or influencer at a manufacturing company,
(b) has a specific product interest that Wasco can serve, (c) has a plausible
timeline/budget signal.

Score 0-100 where 100 = hot, contact immediately. Include:
- score
- summary: 1 short sentence describing the lead's likely intent
- recommendedAction: the next concrete step Wasco should take`;

export async function scoreLead(leadPayload: Record<string, unknown>) {
  return runStructured<{
    score: number;
    summary: string;
    recommendedAction: string;
  }>({
    system: LEAD_SCORING_SYSTEM,
    user: [
      `Lead data:\n${JSON.stringify(leadPayload, null, 2)}\n\nReturn JSON matching the schema.`,
    ],
    schema: LEAD_SCORING_SCHEMA,
    maxTokens: 1024,
  });
}

export async function summarizeCaseStudyForPost(fullContent: string) {
  return runText({
    system:
      "Summarize the following case study into 4-6 bullet points with specific numbers, suitable as source material for a LinkedIn post. Keep it punchy and technical.",
    user: [fullContent],
    maxTokens: 800,
  });
}
