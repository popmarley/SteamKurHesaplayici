import { invoke } from "@tauri-apps/api/core";
import type { RateProvider, RateResult } from "./rateProvider";

const CACHE_KEY = "steam-market-try-helper:tcmb-rate-cache";
const MIN_REFRESH_INTERVAL_MS = 10 * 60 * 1000;

interface CachedRate {
  rate: number;
  fetchedAt: string;
}

export class TcmbRateProvider implements RateProvider {
  readonly id = "tcmb";

  async getRate(): Promise<RateResult> {
    const cached = readCache();

    if (cached && Date.now() - Date.parse(cached.fetchedAt) < MIN_REFRESH_INTERVAL_MS) {
      return {
        rate: cached.rate,
        source: "cache",
        fetchedAt: cached.fetchedAt,
        isStale: false,
        warning: "TCMB rate is cached to avoid frequent requests."
      };
    }

    try {
      const xml = await invoke<string>("fetch_tcmb_today_xml");
      const rate = parseUsdTryRate(xml);
      const fetchedAt = new Date().toISOString();
      const nextCache = { rate, fetchedAt };
      localStorage.setItem(CACHE_KEY, JSON.stringify(nextCache));

      return {
        rate,
        source: "tcmb",
        fetchedAt,
        isStale: false,
        warning: "TCMB is an indicator rate, not live market FX."
      };
    } catch (error) {
      if (cached) {
        return {
          rate: cached.rate,
          source: "cache",
          fetchedAt: cached.fetchedAt,
          isStale: true,
          warning: `Network failed. Using last successful rate. ${getErrorMessage(error)}`
        };
      }

      throw new Error(`TCMB rate could not be loaded. ${getErrorMessage(error)}`);
    }
  }
}

export function parseUsdTryRate(xml: string): number {
  const document = new DOMParser().parseFromString(xml, "application/xml");
  const parseError = document.querySelector("parsererror");

  if (parseError) {
    throw new Error("TCMB response is not valid XML.");
  }

  const usdNode = document.querySelector('Currency[CurrencyCode="USD"]');
  const rateText =
    usdNode?.querySelector("ForexSelling")?.textContent ??
    usdNode?.querySelector("ForexBuying")?.textContent;
  const rate = Number(rateText?.trim().replace(",", "."));

  if (!Number.isFinite(rate) || rate <= 0) {
    throw new Error("USD/TRY rate was not found in TCMB response.");
  }

  return rate;
}

function readCache(): CachedRate | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) {
      return null;
    }

    const parsed = JSON.parse(raw) as Partial<CachedRate>;
    if (
      typeof parsed.fetchedAt === "string" &&
      typeof parsed.rate === "number" &&
      Number.isFinite(parsed.rate) &&
      parsed.rate > 0
    ) {
      return {
        fetchedAt: parsed.fetchedAt,
        rate: parsed.rate
      };
    }
  } catch {
    localStorage.removeItem(CACHE_KEY);
  }

  return null;
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
