import "server-only";
import { Resend } from "resend";

let cached: Resend | null = null;

export class EmailDisabledError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "EmailDisabledError";
  }
}

function getResend(): Resend {
  if (cached) return cached;
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    throw new EmailDisabledError(
      "RESEND_API_KEY not set. Add it to .env to enable email sending."
    );
  }
  cached = new Resend(key);
  return cached;
}

export function emailEnabled(): boolean {
  return Boolean(process.env.RESEND_API_KEY);
}

export async function sendEmail(input: {
  to: string;
  cc?: string;
  bcc?: string;
  subject: string;
  html?: string;
  text: string;
}): Promise<{ id: string }> {
  const resend = getResend();
  const from = process.env.RESEND_FROM || "Wasco Trading <onboarding@resend.dev>";
  const { data, error } = await resend.emails.send({
    from,
    to: input.to,
    cc: input.cc ? input.cc : undefined,
    bcc: input.bcc ? input.bcc : undefined,
    subject: input.subject,
    html: input.html,
    text: input.text,
  });
  if (error) {
    throw new Error(
      `Resend error: ${typeof error === "string" ? error : JSON.stringify(error)}`
    );
  }
  return { id: data?.id ?? "unknown" };
}
