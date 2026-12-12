import { useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import Checkbox from '../components/Checkbox';
import Button from '../components/Button';

// A8.2 Settings – Notifications

const CHANNELS = [
  {
    key: 'popup',
    title: 'Pop-up for High alerts',
    note: 'Shows on screen while the dashboard is open.',
  },
  {
    key: 'daily',
    title: 'Daily summary email',
    note: 'Every morning at 07:00 with yesterday’s trips and alerts.',
  },
  {
    key: 'weekly',
    title: 'Weekly report email',
    note: 'Sunday 8:00 — the same numbers as the Reports page.',
  },
];

const DEFAULTS = { popup: true, daily: true, weekly: true };

export default function SettingsNotifications() {
  const [settings, setSettings] = useState(DEFAULTS);
  const [saved, setSaved] = useState(false);

  const update = (patch) => {
    setSettings((current) => ({ ...current, ...patch }));
    setSaved(false);
  };

  return (
    <DashboardLayout title="Settings" active="settings">
      <section className="bg-surface border border-default rounded-lg">
        <h2 className="text-h3 text-primary px-lg pt-lg pb-sm">How should we tell you?</h2>
        <ul>
          {CHANNELS.map(({ key, title, note }) => (
            <li key={key} className="flex items-center gap-md px-lg py-md border-t border-default">
              <div className="flex-1 min-w-0">
                <p className="text-body-strong text-primary">{title}</p>
                <p className="text-body-sm text-secondary">{note}</p>
              </div>
              <Checkbox
                aria-label={title}
                checked={settings[key]}
                onChange={(event) => update({ [key]: event.target.checked })}
              />
            </li>
          ))}
        </ul>
      </section>

      <div className="flex items-center justify-end gap-sm">
        {saved && <span className="text-body-sm text-safe mr-auto">Notification settings saved.</span>}
        <Button
          variant="secondary"
          onClick={() => {
            setSettings(DEFAULTS);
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
