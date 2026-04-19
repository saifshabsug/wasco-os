import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { getClient, MODEL } from "./claude";
import { getProvider, type SearchResult } from "../scraping/providers";
import { prisma } from "../db";

/**
 * Autonomous sourcing agent — Claude runs a tool-use loop and can:
 *  - search supplier platforms (via the scraper abstraction; returns empty
 *    results until a real scraping provider is wired up)
 *  - query the Wasco supplier DB for vetted matches
 *  - look up past deal prices from the documents table
 *
 * The agent returns a final recommendation. The trace of tool calls is
 * captured so the UI can show what the agent did.
 */

export type AgentStep = {
  type: "tool_use" | "tool_result" | "text";
  tool?: string;
  input?: Record<string, unknown>;
  output?: unknown;
  text?: string;
};

export type AutonomousSourcingResult = {
  finalAnswer: string;
  steps: AgentStep[];
  totalTokens: number;
};

const TOOLS: Anthropic.Tool[] = [
  {
    name: "search_supplier_platform",
    description:
      "Search Alibaba / 1688 / Taobao / Made-in-China for a product. Returns supplier listings (may be empty if the scraping provider is not configured yet).",
    input_schema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Search query text" },
        platform: {
          type: "string",
          enum: ["alibaba", "1688", "taobao", "made_in_china"],
        },
        language: { type: "string", enum: ["english", "chinese"] },
        max_results: { type: "integer" },
      },
      required: ["query", "platform"],
    },
  },
  {
    name: "search_internal_suppliers",
    description:
      "Search Wasco's internal supplier database (previously vetted Chinese suppliers). Use this BEFORE scraping — if we've already worked with a relevant supplier, that's a lower-risk option.",
    input_schema: {
      type: "object",
      properties: {
        keyword: {
          type: "string",
          description: "Keyword to match against supplier name, specialties, or notes.",
        },
      },
      required: ["keyword"],
    },
  },
  {
    name: "lookup_past_deal_prices",
    description:
      "Look up past Wasco quotation / invoice line-item prices matching a product description. Gives the agent a sense of market pricing from actual deals.",
    input_schema: {
      type: "object",
      properties: {
        description_keyword: { type: "string" },
      },
      required: ["description_keyword"],
    },
  },
];

async function runTool(
  name: string,
  input: Record<string, unknown>
): Promise<unknown> {
  if (name === "search_supplier_platform") {
    const provider = getProvider();
    const results: SearchResult[] = await provider.search({
      query: String(input.query ?? ""),
      platform: (input.platform ?? "alibaba") as
        | "alibaba"
        | "1688"
        | "taobao"
        | "made_in_china",
      language: (input.language ?? "english") as "english" | "chinese",
      maxResults: Number(input.max_results ?? 10),
    });
    return {
      provider_status: provider.status,
      notice:
        provider.status === "not_configured"
          ? "Scraping provider not configured. Wire up ScrapingBee / Bright Data / custom and re-run. Skip this tool and rely on internal data + reasoning for now."
          : undefined,
      results,
    };
  }

  if (name === "search_internal_suppliers") {
    const keyword = String(input.keyword ?? "");
    const rows = await prisma.supplier.findMany({
      where: {
        OR: [
          { name: { contains: keyword } },
          { specialties: { contains: keyword } },
          { notes: { contains: keyword } },
        ],
      },
      orderBy: { trustLevel: "asc" },
      take: 15,
    });
    return rows.map((s) => ({
      id: s.id,
      name: s.name,
      city: s.city,
      country: s.country,
      trustLevel: s.trustLevel,
      riskScore: s.riskScore,
      specialties: JSON.parse(s.specialties || "[]"),
      notes: s.notes,
    }));
  }

  if (name === "lookup_past_deal_prices") {
    const keyword = String(input.description_keyword ?? "");
    const items = await prisma.lineItem.findMany({
      where: { description: { contains: keyword } },
      include: { document: { select: { docNumber: true, docDate: true } } },
      orderBy: { document: { docDate: "desc" } },
      take: 20,
    });
    return items.map((li) => ({
      itemCode: li.itemCode,
      description: li.description,
      unit: li.unit,
      quantity: li.quantity,
      unitPrice: li.unitPrice,
      docNumber: li.document.docNumber,
      docDate: li.document.docDate,
    }));
  }

  return { error: `Unknown tool: ${name}` };
}

const SYSTEM = `You are an autonomous sourcing agent for Wasco Trading Company — specialist
in AAC (Autoclaved Aerated Concrete) production machinery from China to the Gulf.

Your job: given a product brief from the operator, research using the tools
and produce a recommendation. You MUST:

1. Start by searching the internal supplier DB — if Wasco already has a vetted
   supplier for this, that's the best baseline.
2. Look up past deal prices for this category to anchor expectations.
3. Optionally search external platforms (returns empty if scraping is not set
   up — don't fail in that case, note it and rely on your internal knowledge).
4. Produce a final recommendation with:
   - Recommended path (existing supplier / new search / variation)
   - Price expectation range (USD)
   - Key risks or questions to clarify before quoting
   - Concrete next actions for Waseem

Keep tool calls to a minimum. Never take more than 6 tool turns.`;

export async function runAutonomousSourcing(brief: string): Promise<AutonomousSourcingResult> {
  const client = getClient();
  const messages: Anthropic.MessageParam[] = [
    { role: "user", content: brief },
  ];
  const steps: AgentStep[] = [];
  let totalTokens = 0;
  let finalText = "";

  for (let i = 0; i < 6; i++) {
    const resp = (await client.messages.create({
      model: MODEL,
      max_tokens: 4096,
      system: SYSTEM,
      tools: TOOLS,
      messages,
    })) as Anthropic.Message;

    totalTokens += (resp.usage?.input_tokens ?? 0) + (resp.usage?.output_tokens ?? 0);

    const toolUses = resp.content.filter(
      (b): b is Anthropic.ToolUseBlock => b.type === "tool_use"
    );
    const texts = resp.content.filter(
      (b): b is Anthropic.TextBlock => b.type === "text"
    );

    for (const t of texts) {
      steps.push({ type: "text", text: t.text });
      finalText = t.text;
    }

    if (resp.stop_reason === "end_turn" || toolUses.length === 0) {
      break;
    }

    // Append assistant message with the tool_use blocks
    messages.push({ role: "assistant", content: resp.content });

    const toolResults: Anthropic.ToolResultBlockParam[] = [];
    for (const tu of toolUses) {
      const input = (tu.input ?? {}) as Record<string, unknown>;
      steps.push({ type: "tool_use", tool: tu.name, input });
      const output = await runTool(tu.name, input);
      steps.push({ type: "tool_result", tool: tu.name, output });
      toolResults.push({
        type: "tool_result",
        tool_use_id: tu.id,
        content: JSON.stringify(output).slice(0, 15_000),
      });
    }

    messages.push({ role: "user", content: toolResults });
  }

  return {
    finalAnswer: finalText,
    steps,
    totalTokens,
  };
}
