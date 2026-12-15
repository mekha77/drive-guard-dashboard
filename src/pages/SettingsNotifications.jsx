import { useEffect, useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import Checkbox from '../components/Checkbox';
import Button from '../components/Button';
import { useLanguage } from '../i18n/LanguageContext';
import { getSettings, updateSettings } from '../services/api';

// A8.2 Settings – Notifications

const CHANNELS = [
  { key: 'popup', titleKey: 'settings.notifications.popup', noteKey: 'settings.notifications.popupNote' },
  { key: 'daily', titleKey: 'settings.notifications.daily', noteKey: 'settings.notifications.dailyNote' },
  { key: 'weekly', titleKey: 'settings.notifications.weekly', noteKey: 'settings.notifications.weeklyNote' },
];

const DEFAULTS = { popup: true, daily: true, weekly: true };

export default function SettingsNotifications() {
  const { t } = useLanguage();
  const [settings, setSettings] = useState(DEFAULTS);
  const [base, setBase] = useState(DEFAULTS); // last values the server has
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  const KEYS = ['popup', 'daily', 'weekly'];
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
        <h2 className='text-h3 text-primary px-lg pt-lg pb-sm'>{t('settings.notifications.title')}</h2>
        <ul>
          {CHANNELS.map(({ key, titleKey, noteKey }) => (
            <li key={key} className="flex items-center gap-md px-lg py-md border-t border-default">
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

      <div className="flex items-center justify-end gap-sm">
        {error && <span className='text-body-sm text-danger me-auto'>{error}</span>}
        {saved && <span className='text-body-sm text-safe me-auto'>{t('settings.notifications.saved')}</span>}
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