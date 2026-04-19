import "server-only";

/**
 * 17track.net integration — register a tracking number and pull events.
 *
 * Requires SEVENTEEN_TRACK_KEY in env. Sign up at https://api.17track.net/
 * Free tier supports ~2000 tracking numbers/month which is far beyond Wasco's volume.
 *
 * This module is intentionally a thin wrapper — do not call it from client code.
 */

const BASE_URL = "https://api.17track.net";

export class TrackingDisabledError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "TrackingDisabledError";
  }
}

function getKey(): string {
  const key = process.env.SEVENTEEN_TRACK_KEY;
  if (!key) {
    throw new TrackingDisabledError(
      "SEVENTEEN_TRACK_KEY not set. Sign up at https://api.17track.net and add the key to .env"
    );
  }
  return key;
}

export function trackingEnabled(): boolean {
  return Boolean(process.env.SEVENTEEN_TRACK_KEY);
}

async function post(endpoint: string, body: unknown) {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "17token": getKey(),
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    throw new Error(`17track ${endpoint} failed: ${res.status} ${await res.text()}`);
  }
  return res.json();
}

export async function registerTrackingNumber(
  trackingNumber: string,
  carrier?: number
): Promise<void> {
  await post("/track/v2.2/register", [
    { number: trackingNumber, carrier: carrier ?? 0 },
  ]);
}

export type SeventeenTrackEvent = {
  time: string;
  location: string | null;
  description: string;
  stage: string | null;
};

export async function getTrackingEvents(
  trackingNumber: string
): Promise<SeventeenTrackEvent[]> {
  const json = (await post("/track/v2.2/gettrackinfo", [
    { number: trackingNumber },
  ])) as {
    data?: {
      accepted?: Array<{
        track_info?: {
          tracking?: {
            providers?: Array<{
              events?: Array<{
                time_iso: string;
                location?: string;
                description: string;
                stage?: string;
              }>;
            }>;
          };
        };
      }>;
    };
  };

  const events: SeventeenTrackEvent[] = [];
  const providers = json.data?.accepted?.[0]?.track_info?.tracking?.providers ?? [];
  for (const p of providers) {
    for (const e of p.events ?? []) {
      events.push({
        time: e.time_iso,
        location: e.location ?? null,
        description: e.description,
        stage: e.stage ?? null,
      });
    }
  }
  return events;
}
