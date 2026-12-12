import { useState } from 'react';
import { Eye, Smartphone } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import Checkbox from '../components/Checkbox';
import Button from '../components/Button';

// A8.1 Settings – Alerts & detection

const DETECTIONS = [
  {
    key: 'drowsiness',
    title: 'Drowsiness',
    note: 'Eyes closing for too long, slow blinking and yawning.',
    Icon: Eye,
  },
  {
    key: 'phone',
    title: 'Phone use',
    note: 'Phone in hand or at the ear while the car is moving.',
    Icon: Smartphone,
  },
];

const DEFAULTS = {
  drowsiness: true,
  phone: true,
  eyesClosed: 2,
  phoneMoving: 3,
};

export default function SettingsAlerts() {
  const [settings, setSettings] = useState(DEFAULTS);
  const [saved, setSaved] = useState(false);

  const update = (patch) => {
    setSettings((current) => ({ ...current, ...patch }));
    setSaved(false);
  };

  return (
    <DashboardLayout title="Settings" active="settings">
      <section className="bg-surface border border-default rounded-lg">
        <h2 className="text-h3 text-primary px-lg pt-lg pb-sm">What to detect</h2>
        <ul>
          {DETECTIONS.map(({ key, title, note, Icon }) => (
            <li
              key={key}
              className="flex items-center gap-md px-lg py-md border-t border-default"
            >
              <span className="w-10 h-10 rounded-md bg-raised grid place-items-center text-secondary shrink-0">
                <Icon size={18} />
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-body-strong text-primary">{title}</p>
                <p className="text-body-sm text-secondary">{note}</p>
              </div>
              <Checkbox
                aria-label={`Detect ${title}`}
                checked={settings[key]}
                onChange={(event) => update({ [key]: event.target.checked })}
              />
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-surface border border-default rounded-lg">
        <div className="flex items-center gap-md px-lg py-md border-t-0">
          <span className="flex-1 text-body text-primary">Eyes closed for longer than</span>
          <input
            type="range"
            min={0.5}
            max={5}
            step={0.5}
            value={settings.eyesClosed}
            onChange={(event) => update({ eyesClosed: Number(event.target.value) })}
            aria-label="Eyes closed for longer than"
            className="w-[240px] accent-[rgb(var(--accent-default))]"
          />
          <span className="w-[56px] text-right text-body-sm text-secondary">
            {settings.eyesClosed.toFixed(1)} s
          </span>
        </div>
        <div className="flex items-center gap-md px-lg py-md border-t border-default">
          <span className="flex-1 text-body text-primary">Phone in hand while moving for longer than</span>
          <input
            type="range"
            min={1}
            max={10}
            step={1}
            value={settings.phoneMoving}
            onChange={(event) => update({ phoneMoving: Number(event.target.value) })}
            aria-label="Phone in hand while moving for longer than"
            className="w-[240px] accent-[rgb(var(--accent-default))]"
          />
          <span className="w-[56px] text-right text-body-sm text-secondary">
            {settings.phoneMoving} s
          </span>
        </div>
      </section>

      <div className="flex items-center justify-end gap-sm">
        {saved && <span className="text-body-sm text-safe mr-auto">Detection settings saved.</span>}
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
