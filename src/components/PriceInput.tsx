import type { Translation } from "../i18n";

interface PriceInputProps {
  value: string;
  onChange: (value: string) => void;
  onNormalize: () => void;
  marketUrl: string;
  onMarketUrlChange: (value: string) => void;
  t: Translation;
}

export function PriceInput({ value, onChange, onNormalize, marketUrl, onMarketUrlChange, t }: PriceInputProps) {
  return (
    <section className="panel input-panel">
      <div className="section-heading">
        <div>
          <p className="label">{t.usdPrice}</p>
          <h2>{t.pasteMarketPrices}</h2>
        </div>
      </div>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onNormalize}
        spellCheck={false}
        placeholder={"0.03\n1.25\n12.99\n125"}
      />
      <label className="field">
        <span>{t.marketUrlOptional}</span>
        <input
          value={marketUrl}
          onChange={(event) => onMarketUrlChange(event.target.value)}
          placeholder="https://steamcommunity.com/market/listings/..."
        />
      </label>
      <p className="safety-line">{t.safetyLine}</p>
    </section>
  );
}
