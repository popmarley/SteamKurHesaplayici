import type { RateProvider, RateResult } from "./rateProvider";

export class ManualRateProvider implements RateProvider {
  readonly id = "manual";

  constructor(private readonly rate: number) {}

  async getRate(): Promise<RateResult> {
    if (!Number.isFinite(this.rate) || this.rate <= 0) {
      throw new Error("Manual USD/TRY rate must be greater than zero.");
    }

    return {
      rate: this.rate,
      source: "manual",
      fetchedAt: new Date().toISOString(),
      isStale: false,
      warning: "Manual rate is active. TCMB API is not queried."
    };
  }
}
