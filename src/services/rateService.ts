import { ManualRateProvider } from "./manualProvider";
import type { RateResult } from "./rateProvider";
import { TcmbRateProvider } from "./tcmbProvider";

export interface RateServiceOptions {
  manualRateEnabled: boolean;
  manualRate: number;
}

export async function getUsdTryRate(options: RateServiceOptions): Promise<RateResult> {
  const provider = options.manualRateEnabled
    ? new ManualRateProvider(options.manualRate)
    : new TcmbRateProvider();

  return provider.getRate();
}
