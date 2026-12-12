import { useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import Button from '../components/Button';
import { useTheme } from '../theme/ThemeContext';

// A8.3 Settings – Appearance

const THEMES = [
  { key: 'dark', label: 'Dark' },
  { key: 'light', label: 'Light' },
  { key: 'system', label: 'Match system' },
];

const UNITS = [
  { label: 'Date format', value: '20 Oct 2026' },
  { label: 'Time', value: '24-hour (14:30)' },
  { label: 'Distance', value: 'Kilometres' },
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
  const [mode, setMode] = useState(theme);
  const [language, setLanguage] = useState('en');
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
    <DashboardLayout title="Settings" active="settings">
      <section className="bg-surface border border-default rounded-lg">
        <div className="px-lg pt-lg pb-md">
          <h2 className="text-h3 text-primary">Theme</h2>
          <p className="text-body-sm text-secondary mt-2xs">
            Dark is the default. It’s easier on the eyes for night shifts.
          </p>
        </div>
        <div className="grid grid-cols-3 gap-md px-lg pb-lg">
          {THEMES.map(({ key, label }) => {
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
                  <span className="text-label text-primary">{label}</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="bg-surface border border-default rounded-lg">
        <div className="px-lg pt-lg pb-md">
          <h2 className="text-h3 text-primary">Language</h2>
          <p className="text-body-sm text-secondary mt-2xs">
            Arabic switches the dashboard to right-to-left.
          </p>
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
                setLanguage(key);
                setSaved(false);
              }}
              aria-pressed={language === key}
              className={`h-[40px] min-w-[96px] px-md rounded-md border text-label transition-colors ${
                language === key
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
        <h2 className="text-h3 text-primary px-lg pt-lg pb-sm">Date and units</h2>
        <ul>
          {UNITS.map(({ label, value }) => (
            <li
              key={label}
              className="flex items-center gap-md px-lg py-md border-t border-default"
            >
              <span className="flex-1 text-body text-primary">{label}</span>
              <span className="text-body-sm text-secondary">{value}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="flex items-center justify-end gap-sm">
        {saved && <span className="text-body-sm text-safe mr-auto">Appearance settings saved.</span>}
        <Button
          variant="secondary"
          onClick={() => {
            setMode(theme);
            setLanguage('en');
            setSaved(false);
          }}
        >
          Cancel
        </Button>
        <Button onClick={() => setSaved(true)}>Save changes</Button>
      </div>
    </DashboardLayout>
  );
}
