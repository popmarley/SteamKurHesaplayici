import { Pin, Clipboard, Minimize2, SlidersHorizontal, Languages } from "lucide-react";
import { Toggle } from "./Toggle";
import type { Settings } from "../store/settingsStore";
import type { Language, Translation } from "../i18n";

interface SettingsPanelProps {
  settings: Settings;
  t: Translation;
  onChange: (patch: Partial<Settings>) => void;
}

export function SettingsPanel({ settings, t, onChange }: SettingsPanelProps) {
  return (
    <section className="settings-row">
      <div className="language-select">
        <Languages size={15} />
        <label>
          <span>{t.language}</span>
          <select
            value={settings.language}
            onChange={(event) => onChange({ language: event.target.value as Language })}
          >
            <option value="tr">TR</option>
            <option value="en">EN</option>
          </select>
        </label>
      </div>
      <div className="setting-cluster">
        <Pin size={15} />
        <Toggle checked={settings.alwaysOnTop} label={t.alwaysOnTop} onChange={(alwaysOnTop) => onChange({ alwaysOnTop })} />
      </div>
      <div className="setting-cluster">
        <Clipboard size={15} />
        <Toggle
          checked={settings.clipboardWatcher}
          label={t.clipboardWatcher}
          onChange={(clipboardWatcher) => onChange({ clipboardWatcher })}
        />
      </div>
      <div className="setting-cluster">
        <Minimize2 size={15} />
        <Toggle checked={settings.miniMode} label={t.miniMode} onChange={(miniMode) => onChange({ miniMode })} />
      </div>
      <div className="manual-rate">
        <SlidersHorizontal size={15} />
        <Toggle
          checked={settings.manualRateEnabled}
          label={t.manualRate}
          onChange={(manualRateEnabled) => onChange({ manualRateEnabled })}
        />
        <input
          aria-label={t.manualRateAria}
          type="number"
          inputMode="decimal"
          min="0"
          step="0.0001"
          value={settings.manualRate}
          disabled={!settings.manualRateEnabled}
          onChange={(event) => onChange({ manualRate: Number(event.target.value) })}
        />
      </div>
    </section>
  );
}
