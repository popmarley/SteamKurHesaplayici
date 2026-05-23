export type RateSource = "tcmb" | "manual" | "cache";

export interface RateResult {
  rate: number;
  source: RateSource;
  fetchedAt: string;
  isStale: boolean;
  warning?: string;
}

export interface RateProvider {
  readonly id: string;
  getRate(): Promise<RateResult>;
}
