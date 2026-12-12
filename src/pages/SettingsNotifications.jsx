import { useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import Checkbox from '../components/Checkbox';
import Button from '../components/Button';
import { useLanguage } from '../i18n/LanguageContext';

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
  const [saved, setSaved] = useState(false);

  const update = (patch) => {
    setSettings((current) => ({ ...current, ...patch }));
    setSaved(false);
  };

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
        {saved && <span className='text-body-sm text-safe me-auto'>{t('settings.notifications.saved')}</span>}
        <Button
          variant="secondary"
          onClick={() => {
            setSettings(DEFAULTS);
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
