import "server-only";
import Anthropic from "@anthropic-ai/sdk";

let cached: Anthropic | null = null;

export function getClient(): Anthropic {
  if (cached) return cached;
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new AiDisabledError(
      "ANTHROPIC_API_KEY is not set. Add it to .env to enable AI features."
    );
  }
  cached = new Anthropic({ apiKey });
  return cached;
}

export class AiDisabledError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AiDisabledError";
  }
}

export function aiEnabled(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

export const MODEL = "claude-opus-4-7";
export const MODEL_FAST = "claude-haiku-4-5";

type TextContentInput = string | { type: "text"; text: string };
type ImageContentInput = {
  type: "image";
  mediaType: "image/jpeg" | "image/png" | "image/gif" | "image/webp";
  base64: string;
};
export type PromptContent = TextContentInput | ImageContentInput;

type InternalBlock =
  | { type: "text"; text: string }
  | {
      type: "image";
      source: {
        type: "base64";
        media_type: "image/jpeg" | "image/png" | "image/gif" | "image/webp";
        data: string;
      };
    };

function toAnthropicContent(content: PromptContent[]): InternalBlock[] {
  return content.map<InternalBlock>((c) => {
    if (typeof c === "string") return { type: "text", text: c };
    if (c.type === "text") return { type: "text", text: c.text };
    return {
      type: "image",
      source: { type: "base64", media_type: c.mediaType, data: c.base64 },
    };
  });
}

export async function runStructured<T>({
  system,
  user,
  schema,
  model = MODEL,
  maxTokens = 4096,
}: {
  system: string;
  user: PromptContent[];
  schema: Record<string, unknown>;
  model?: string;
  maxTokens?: number;
}): Promise<T> {
  const client = getClient();
  const resp = (await client.messages.create({
    model,
    max_tokens: maxTokens,
    system,
    messages: [{ role: "user", content: toAnthropicContent(user) }],
    output_config: {
      format: {
        type: "json_schema",
        schema,
      },
    },
  } as unknown as Anthropic.MessageCreateParams)) as Anthropic.Message;

  const textBlock = resp.content.find(
    (b): b is Anthropic.TextBlock => b.type === "text"
  );
  if (!textBlock) throw new Error("No text block returned from model");
  try {
    return JSON.parse(textBlock.text) as T;
  } catch (err) {
    throw new Error(
      `Failed to parse model JSON: ${err instanceof Error ? err.message : String(err)}\nRaw: ${textBlock.text.slice(0, 500)}`
    );
  }
}

export async function runText({
  system,
  user,
  model = MODEL,
  maxTokens = 2048,
}: {
  system: string;
  user: PromptContent[];
  model?: string;
  maxTokens?: number;
}): Promise<string> {
  const client = getClient();
  const resp = (await client.messages.create({
    model,
    max_tokens: maxTokens,
    system,
    messages: [{ role: "user", content: toAnthropicContent(user) }],
  })) as Anthropic.Message;
  const textBlock = resp.content.find(
    (b): b is Anthropic.TextBlock => b.type === "text"
  );
  return textBlock?.text ?? "";
}
