import { AlertTriangle, RefreshCw } from "lucide-react";
import type { RateResult } from "../services/rateProvider";
import { formatRate } from "../utils/formatCurrency";
import type { Translation } from "../i18n";

interface RatePanelProps {
  rateResult: RateResult | null;
  loading: boolean;
  error: string | null;
  t: Translation;
  onRefresh: () => void;
}

export function RatePanel({ rateResult, loading, error, t, onRefresh }: RatePanelProps) {
  return (
    <section className="rate-panel">
      <div>
        <p className="label">USD/TRY</p>
        <strong className="rate-value">
          {rateResult ? formatRate(rateResult.rate) : loading ? t.loading : t.unavailable}
        </strong>
      </div>
      <button className="icon-button" type="button" onClick={onRefresh} disabled={loading} title={t.refreshRate}>
        <RefreshCw size={16} />
      </button>
      <div className="rate-note">
        <AlertTriangle size={14} />
        <span>{t.indicatorNote}</span>
      </div>
      <p className="timestamp">
        {t.lastUpdated}: {rateResult ? new Date(rateResult.fetchedAt).toLocaleString(t.locale) : "-"}
      </p>
      {error ? <p className="error">{error}</p> : null}
      {rateResult?.warning ? <p className={rateResult.isStale ? "warning" : "muted"}>{translateRateWarning(rateResult.warning, t)}</p> : null}
    </section>
  );
}

function translateRateWarning(warning: string, t: Translation): string {
  if (warning.startsWith("Network failed.")) {
    return t.staleRate;
  }

  if (warning.startsWith("Manual rate")) {
    return t.manualWarning;
  }

  if (warning.startsWith("TCMB rate is cached")) {
    return t.cachedRate;
  }

  return t.tcmbWarning;
}
