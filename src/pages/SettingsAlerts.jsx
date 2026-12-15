import { useEffect, useState } from 'react';
import { Eye, Smartphone } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import Checkbox from '../components/Checkbox';
import Button from '../components/Button';
import { useLanguage } from '../i18n/LanguageContext';
import { getSettings, updateSettings } from '../services/api';

// A8.1 Settings – Alerts & detection

const DETECTIONS = [
  { key: 'drowsiness', titleKey: 'settings.alerts.drowsiness', noteKey: 'settings.alerts.drowsinessNote', Icon: Eye },
  { key: 'phone', titleKey: 'settings.alerts.phone', noteKey: 'settings.alerts.phoneNote', Icon: Smartphone },
];

const DEFAULTS = {
  drowsiness: true,
  phone: true,
  eyesClosed: 2,
  phoneMoving: 3,
};

export default function SettingsAlerts() {
  const { t } = useLanguage();
  const [settings, setSettings] = useState(DEFAULTS);
  const [base, setBase] = useState(DEFAULTS); // last values the server has
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  const KEYS = ['drowsiness', 'phone', 'eyesClosed', 'phoneMoving'];
  const pick = (source) => Object.fromEntries(KEYS.map((key) => [key, source[key]]));

  useEffect(() => {
    let alive = true;
    getSettings()
      .then((res) => {
        if (!alive) return;
        setSettings(pick(res));
        setBase(pick(res));
      })
      .catch((err) => { if (alive) setError(err.message); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  const save = async () => {
    setSaving(true);
    setError('');
    try {
      const res = await updateSettings(settings);
      setSettings(pick(res));
      setBase(pick(res));
      setSaved(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const update = (patch) => {
    setSettings((current) => ({ ...current, ...patch }));
    setSaved(false);
    setError('');
  };

  if (loading) {
    return (
      <DashboardLayout title="nav.settings" active="settings">
        <p className="text-body text-secondary">{error || t('common.loading')}</p>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="nav.settings" active="settings">
      <section className="bg-surface border border-default rounded-lg">
        <h2 className='text-h3 text-primary px-lg pt-lg pb-sm'>{t('settings.alerts.title')}</h2>
        <ul>
          {DETECTIONS.map(({ key, titleKey, noteKey, Icon }) => (
            <li
              key={key}
              className="flex items-center gap-md px-lg py-md border-t border-default"
            >
              <span className="w-10 h-10 rounded-md bg-raised grid place-items-center text-secondary shrink-0">
                <Icon size={18} />
              </span>
              <div className="flex-1 min-w-0">
                <p className='text-body-strong text-primary'>{t(titleKey)}</p>
                <p className='text-body-sm text-secondary'>{t(noteKey)}</p>
              </div>
              <Checkbox
                aria-label={t(titleKey)}
                checked={settings[key]}
                onChange={(event) => update({ [key]: event.target.checked })}
              />
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-surface border border-default rounded-lg">
        <div className="flex items-center gap-md px-lg py-md border-t-0">
          <span className='flex-1 text-body text-primary'>{t('settings.alerts.eyes')}</span>
          <input
            type="range"
            min={0.5}
            max={5}
            step={0.5}
            value={settings.eyesClosed}
            onChange={(event) => update({ eyesClosed: Number(event.target.value) })}
            aria-label={t('settings.alerts.eyes')}
            className="w-[240px] accent-[rgb(var(--accent-default))]"
          />
          <span className="w-[56px] text-right text-body-sm text-secondary">
            {settings.eyesClosed.toFixed(1)} s
          </span>
        </div>
        <div className="flex items-center gap-md px-lg py-md border-t border-default">
          <span className='flex-1 text-body text-primary'>{t('settings.alerts.phoneMoving')}</span>
          <input
            type="range"
            min={1}
            max={10}
            step={1}
            value={settings.phoneMoving}
            onChange={(event) => update({ phoneMoving: Number(event.target.value) })}
            aria-label={t('settings.alerts.phoneMoving')}
            className="w-[240px] accent-[rgb(var(--accent-default))]"
          />
          <span className="w-[56px] text-right text-body-sm text-secondary">
            {settings.phoneMoving} s
          </span>
        </div>
      </section>

      <div className="flex items-center justify-end gap-sm">
        {error && <span className='text-body-sm text-danger me-auto'>{error}</span>}
        {saved && <span className='text-body-sm text-safe me-auto'>{t('settings.alerts.saved')}</span>}
        <Button
          variant="secondary"
          onClick={() => {
            setSettings(base);
            setSaved(false);
            setError('');
          }}
        >
          {t('common.cancel')}
        </Button>
        <Button onClick={save} disabled={saving}>{t('common.save')}</Button>
      </div>
    </DashboardLayout>
  );
}