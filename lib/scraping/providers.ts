import "server-only";

/**
 * Sourcing-platform scraper abstraction.
 *
 * Alibaba, 1688, Made-in-China, and Taobao do not expose public APIs. Scraping
 * them reliably requires one of:
 *
 *  1) A paid scraping service like ScrapingBee, Oxylabs, or Bright Data. Bright
 *     Data in particular has pre-built Alibaba/1688 endpoints.
 *  2) Running Playwright/Puppeteer with residential proxies in-house (fragile
 *     and expensive).
 *
 * This file defines the abstraction so the UI and AI agents can talk to it
 * uniformly. The only provider implemented right now is `StubProvider`, which
 * returns an honest "not-configured" response the UI can render cleanly.
 *
 * To plug in a real provider: implement the `SearchProvider` interface below
 * against ScrapingBee/Bright Data/etc. and wire it up in `getProvider()`.
 */

export type SearchParams = {
  query: string;
  platform: "alibaba" | "1688" | "taobao" | "made_in_china";
  language?: "english" | "chinese";
  maxResults?: number;
};

export type SearchResult = {
  sourceUrl: string;
  title: string;
  supplierName: string | null;
  supplierLocation: string | null;
  priceRange: string | null;
  moq: string | null;
  yearsOnPlatform: number | null;
  image: string | null;
};

export type ProviderStatus = "not_configured" | "stub" | "live";

export interface SearchProvider {
  status: ProviderStatus;
  search(params: SearchParams): Promise<SearchResult[]>;
}

class StubProvider implements SearchProvider {
  status: ProviderStatus = "not_configured";

  async search(_params: SearchParams): Promise<SearchResult[]> {
    return [];
  }
}

export function getProvider(): SearchProvider {
  // When ScrapingBee / Bright Data / custom are configured, switch here.
  // e.g. if (process.env.SCRAPINGBEE_KEY) return new ScrapingBeeProvider();
  return new StubProvider();
}
