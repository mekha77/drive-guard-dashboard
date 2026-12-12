import { useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import Button from '../components/Button';
import { useTheme } from '../theme/ThemeContext';
import { useLanguage } from '../i18n/LanguageContext';

// A8.3 Settings – Appearance

const THEMES = [
  { key: 'dark', labelKey: 'settings.appearance.dark' },
  { key: 'light', labelKey: 'settings.appearance.light' },
  { key: 'system', labelKey: 'settings.appearance.system' },
];

const UNITS = [
  { labelKey: 'settings.appearance.dateFormat', value: '20 Oct 2026' },
  { labelKey: 'settings.appearance.time', value: '24-hour (14:30)' },
  { labelKey: 'settings.appearance.distance', value: 'Kilometres' },
];

function ThemePreview({ mode }) {
  const dark = mode !== 'light';
  return (
    <div
      className={`h-[64px] w-full rounded-sm overflow-hidden flex ${dark ? 'bg-[#0b0b0c]' : 'bg-[#f5f5f4]'}`}
    >
      <div className={`w-[22%] ${dark ? 'bg-[#17171a]' : 'bg-[#ebebe9]'}`} />
      <div className="flex-1 p-xs flex flex-col gap-[5px] justify-center">
        <div className={`h-[6px] w-[70%] rounded-full ${dark ? 'bg-[#2a2a2f]' : 'bg-[#dcdcd8]'}`} />
        <div className={`h-[6px] w-[55%] rounded-full ${dark ? 'bg-[#242428]' : 'bg-[#e2e2de]'}`} />
        <div className={`h-[6px] w-[62%] rounded-full ${dark ? 'bg-[#242428]' : 'bg-[#e2e2de]'}`} />
      </div>
      {mode === 'system' && (
        <div className={`w-[22%] ${dark ? 'bg-[#17171a]' : 'bg-[#ebebe9]'}`} />
      )}
    </div>
  );
}

export default function SettingsAppearance() {
  const { theme, setTheme } = useTheme();
  const { lang, setLang, t } = useLanguage();
  const [mode, setMode] = useState(theme);
  const [saved, setSaved] = useState(false);

  const chooseTheme = (next) => {
    setMode(next);
    setSaved(false);
    if (next === 'system') {
      const systemLight = window.matchMedia('(prefers-color-scheme: light)').matches;
      setTheme(systemLight ? 'light' : 'dark');
      return;
    }
    setTheme(next);
  };

  return (
    <DashboardLayout title="nav.settings" active="settings">
      <section className="bg-surface border border-default rounded-lg">
        <div className="px-lg pt-lg pb-md">
          <h2 className="text-h3 text-primary">{t('settings.appearance.theme')}</h2>
          <p className="text-body-sm text-secondary mt-2xs">{t('settings.appearance.themeNote')}</p>
        </div>
        <div className="grid grid-cols-3 gap-md px-lg pb-lg">
          {THEMES.map(({ key, labelKey }) => {
            const selected = mode === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => chooseTheme(key)}
                aria-pressed={selected}
                className={`text-left rounded-md p-sm border transition-colors ${
                  selected
                    ? 'border-strong bg-raised shadow-[inset_0_0_0_1px_rgb(var(--border-strong))]'
                    : 'border-default bg-surface hover:bg-raised'
                }`}
              >
                <ThemePreview mode={key} />
                <span className="flex items-center gap-xs mt-sm">
                  <span
                    className={`w-[14px] h-[14px] rounded-full border grid place-items-center ${
                      selected ? 'border-strong' : 'border-default'
                    }`}
                  >
                    {selected && <span className="w-[7px] h-[7px] rounded-full bg-accent" />}
                  </span>
                  <span className="text-label text-primary">{t(labelKey)}</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="bg-surface border border-default rounded-lg">
        <div className="px-lg pt-lg pb-md">
          <h2 className="text-h3 text-primary">{t('settings.appearance.language')}</h2>
          <p className="text-body-sm text-secondary mt-2xs">{t('settings.appearance.languageNote')}</p>
        </div>
        <div className="flex items-center gap-sm px-lg pb-lg">
          {[
            { key: 'en', label: 'English' },
            { key: 'ar', label: 'العربية' },
          ].map(({ key, label }) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setLang(key);
                setSaved(false);
              }}
              aria-pressed={lang === key}
              className={`h-[40px] min-w-[96px] px-md rounded-md border text-label transition-colors ${
                lang === key
                  ? 'border-strong bg-raised text-primary'
                  : 'border-default bg-surface text-secondary hover:text-primary'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      <section className="bg-surface border border-default rounded-lg">
        <h2 className="text-h3 text-primary px-lg pt-lg pb-sm">{t('settings.appearance.units')}</h2>
        <ul>
          {UNITS.map(({ labelKey, value }) => (
            <li
              key={labelKey}
              className="flex items-center gap-md px-lg py-md border-t border-default"
            >
              <span className="flex-1 text-body text-primary">{t(labelKey)}</span>
              <span dir="ltr" className="text-body-sm text-secondary">{value}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="flex items-center justify-end gap-sm">
        {saved && <span className="text-body-sm text-safe me-auto">{t('settings.appearance.saved')}</span>}
        <Button
          variant="secondary"
          onClick={() => {
            setMode(theme);
            setSaved(false);
          }}
        >
          {t('common.cancel')}
        </Button>
        <Button onClick={() => setSaved(true)}>{t('common.save')}</Button>
      </div>
    </DashboardLayout>
  );
}
