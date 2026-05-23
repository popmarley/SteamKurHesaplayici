import { formatApproxTry, formatUsd } from "../utils/formatCurrency";
import type { Translation } from "../i18n";

interface ResultsListProps {
  prices: number[];
  rate: number | null;
  t: Translation;
}

export function ResultsList({ prices, rate, t }: ResultsListProps) {
  return (
    <section className="panel results-panel">
      <div className="section-heading">
        <div>
          <p className="label">{t.result}</p>
          <h2>{t.tryEstimates}</h2>
        </div>
        <span className="count">{prices.length}</span>
      </div>

      <div className="results-list">
        {prices.length === 0 ? (
          <div className="empty-state">{t.emptyState}</div>
        ) : (
          prices.map((price, index) => (
            <div className="result-row" key={`${price}-${index}`}>
              <span>{formatUsd(price)}</span>
              <strong>{rate ? formatApproxTry(price * rate) : "-"}</strong>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
