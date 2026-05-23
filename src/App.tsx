import { readText } from "@tauri-apps/plugin-clipboard-manager";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { Info, ShieldCheck } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PriceInput } from "./components/PriceInput";
import { RatePanel } from "./components/RatePanel";
import { ResultsList } from "./components/ResultsList";
import { SettingsPanel } from "./components/SettingsPanel";
import { getUsdTryRate } from "./services/rateService";
import type { RateResult } from "./services/rateProvider";
import { updateSettings, useSettings } from "./store/settingsStore";
import { extractPrices, normalizePriceText } from "./utils/priceParser";
import { formatApproxTry, formatRate } from "./utils/formatCurrency";
import { translations } from "./i18n";

const DEFAULT_INPUT = "0.03\n1.25\n12.99";
const CLIPBOARD_INTERVAL_MS = 1400;

export default function App() {
  const settings = useSettings();
  const [priceText, setPriceText] = useState(DEFAULT_INPUT);
  const [rateResult, setRateResult] = useState<RateResult | null>(null);
  const [rateError, setRateError] = useState<string | null>(null);
  const [loadingRate, setLoadingRate] = useState(false);
  const lastClipboardText = useRef("");
  const t = translations[settings.language];

  const prices = useMemo(() => extractPrices(priceText), [priceText]);
  const firstResult = prices.length > 0 && rateResult ? formatApproxTry(prices[0] * rateResult.rate) : "≈ ₺0,00";

  const refreshRate = useCallback(async () => {
    setLoadingRate(true);
    setRateError(null);

    try {
      const result = await getUsdTryRate({
        manualRateEnabled: settings.manualRateEnabled,
        manualRate: settings.manualRate
      });
      setRateResult(result);
    } catch (error) {
      setRateError(error instanceof Error ? error.message : String(error));
    } finally {
      setLoadingRate(false);
    }
  }, [settings.manualRate, settings.manualRateEnabled]);

  useEffect(() => {
    void refreshRate();
  }, [refreshRate]);

  useEffect(() => {
    void getCurrentWindow().setAlwaysOnTop(settings.alwaysOnTop);
  }, [settings.alwaysOnTop]);

  useEffect(() => {
    if (!settings.clipboardWatcher) {
      return;
    }

    const timer = window.setInterval(async () => {
      try {
        const text = await readText();
        if (!text || text === lastClipboardText.current || extractPrices(text, 1).length === 0) {
          return;
        }

        lastClipboardText.current = text;
        setPriceText(text.trim());
      } catch {
        updateSettings({ clipboardWatcher: false });
      }
    }, CLIPBOARD_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [settings.clipboardWatcher]);

  if (settings.miniMode) {
    return (
      <main className="app mini">
        <div className="mini-header">
          <strong>USD -&gt; TRY</strong>
          <button type="button" onClick={() => updateSettings({ miniMode: false })}>
            {t.full}
          </button>
        </div>
        <div className="mini-grid">
          <span>{rateResult ? formatRate(rateResult.rate) : "-"}</span>
          <input value={priceText} onChange={(event) => setPriceText(event.target.value)} aria-label={t.usdPrice} />
          <strong>{firstResult}</strong>
        </div>
      </main>
    );
  }

  return (
    <main className="app">
      <header className="app-header">
        <div>
          <h1>{t.appTitle}</h1>
          <p>{t.appSubtitle}</p>
        </div>
        <div className="safe-badge">
          <ShieldCheck size={16} />
          <span>{t.noSteamIntegration}</span>
        </div>
      </header>

      <RatePanel rateResult={rateResult} loading={loadingRate} error={rateError} t={t} onRefresh={refreshRate} />
      <SettingsPanel settings={settings} t={t} onChange={updateSettings} />

      <div className="workspace">
        <PriceInput
          value={priceText}
          onChange={setPriceText}
          onNormalize={() => setPriceText((current) => normalizePriceText(current))}
          marketUrl={settings.marketUrl}
          onMarketUrlChange={(marketUrl) => updateSettings({ marketUrl })}
          t={t}
        />
        <ResultsList prices={prices} rate={rateResult?.rate ?? null} t={t} />
      </div>

      <section className="about-panel" aria-label={t.aboutTitle}>
        <div>
          <p className="label">{t.aboutTitle}</p>
          <p>{t.aboutText}</p>
        </div>
        <div className="about-meta">
          <Info size={15} />
          <span>{t.developer}: Pop Marley</span>
          <span>{t.version}</span>
          <span>{t.copyright}</span>
        </div>
      </section>
    </main>
  );
}
