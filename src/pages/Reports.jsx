import { useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  ChevronRight,
  Download,
  Mail,
  X,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import SegmentedControl from '../components/SegmentedControl';
import StatusBadge from '../components/StatusBadge';
import Button from '../components/Button';

// A4 Reports – fleet performance and safety insights.
// Figures are sample dashboard data, same as the other pages.

const PERIODS = [
  { value: 'WEEK', label: 'Week' },
  { value: 'MONTH', label: 'Month' },
  { value: 'CUSTOM', label: 'Custom' },
];

const RANGES = {
  WEEK: '13 – 19 Oct 2026',
  MONTH: '1 – 31 Oct 2026',
};

const DAILY = [
  { day: 'Mon', drowsiness: 28, phone: 16 },
  { day: 'Tue', drowsiness: 24, phone: 14 },
  { day: 'Wed', drowsiness: 16, phone: 15 },
  { day: 'Thu', drowsiness: 26, phone: 25 },
  { day: 'Fri', drowsiness: 21, phone: 18 },
  { day: 'Sat', drowsiness: 14, phone: 6 },
  { day: 'Sun', drowsiness: 17, phone: 15 },
];

const TYPE_ROWS = [
  { name: 'Drowsiness', count: 62, color: 'rgb(var(--danger-default))' },
  { name: 'Phone use', count: 42, color: 'rgb(var(--warning-default))' },
];

const COACHING = [
  {
    initials: 'OK',
    name: 'Omar Khaled',
    note: '11 drowsiness alerts, most before 08:00',
    delta: '+21 this week',
    level: 'HIGH',
    score: 82,
  },
  {
    initials: 'YA',
    name: 'Youssef Ali',
    note: 'Phone use on Ring Road, 8 times',
    delta: '+9 this week',
    level: 'HIGH',
    score: 74,
  },
  {
    initials: 'KN',
    name: 'Karim Nabil',
    note: 'Warnings rising on evening shifts',
    delta: '+5 this week',
    level: 'MEDIUM',
    score: 58,
  },
];

const CHART_HEIGHT = 200;

function StatCard({ label, value, suffix, change, direction }) {
  const Icon = direction === 'down' ? ArrowDownRight : ArrowUpRight;
  return (
    <div className="flex flex-col gap-xs bg-surface border border-default rounded-lg p-lg">
      <p className="text-overline uppercase text-secondary">{label}</p>
      <p className="text-display-score text-primary">
        {value}
        {suffix && <span className="text-h3 text-secondary"> {suffix}</span>}
      </p>
      <p className="flex items-center gap-2xs text-body-sm text-safe">
        <Icon size={14} />
        {change}
      </p>
    </div>
  );
}

function DailyBars() {
  const max = Math.max(...DAILY.map((d) => d.drowsiness + d.phone));
  return (
    <div
      className="flex items-end justify-between gap-sm pt-lg"
      style={{ height: CHART_HEIGHT + 40 }}
      role="img"
      aria-label="Alerts by day, stacked by alert type"
    >
      {DAILY.map(({ day, drowsiness, phone }) => {
        const total = drowsiness + phone;
        const totalHeight = Math.round((total / max) * CHART_HEIGHT);
        const drowsyHeight = Math.round((drowsiness / total) * totalHeight);
        return (
          <div key={day} className="flex-1 flex flex-col items-center justify-end gap-xs h-full">
            <div
              className="w-full max-w-[32px] flex flex-col justify-end rounded-t-sm overflow-hidden"
              style={{ height: totalHeight }}
            >
              <div style={{ height: totalHeight - drowsyHeight, background: 'rgb(var(--warning-default))' }} />
              <div style={{ height: drowsyHeight, background: 'rgb(var(--danger-default))' }} />
            </div>
            <span className="text-caption text-secondary">{day}</span>
          </div>
        );
      })}
    </div>
  );
}

function TypeBars() {
  const max = Math.max(...TYPE_ROWS.map((row) => row.count));
  return (
    <div className="flex flex-col gap-md">
      {TYPE_ROWS.map(({ name, count, color }) => (
        <div key={name} className="flex flex-col gap-xs">
          <div className="flex items-baseline justify-between gap-md">
            <span className="text-body-sm text-primary">{name}</span>
            <span className="text-body-sm text-secondary">{count} alerts</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-raised overflow-hidden">
            <div
              className="h-full rounded-full"
              style={{ width: `${Math.round((count / max) * 100)}%`, background: color }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Reports() {
  const [period, setPeriod] = useState('WEEK');
  const [customDate, setCustomDate] = useState('');
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [scheduled, setScheduled] = useState(false);

  const rangeLabel = useMemo(() => {
    if (period === 'CUSTOM') {
      if (!customDate) return 'Choose a date';
      return new Date(customDate).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    }
    return RANGES[period];
  }, [period, customDate]);

  return (
    <DashboardLayout title="nav.reports" active="reports">
      <div className="flex items-center justify-between gap-md flex-wrap">
        <div className="flex items-center gap-sm flex-wrap">
          <SegmentedControl options={PERIODS} value={period} onChange={setPeriod} />
          {period === 'CUSTOM' ? (
            <input
              type="date"
              value={customDate}
              onChange={(event) => setCustomDate(event.target.value)}
              aria-label="Report date"
              className="h-[36px] px-sm rounded-md bg-surface border border-default text-body-sm text-primary"
            />
          ) : (
            <span className="inline-flex items-center gap-xs h-[36px] px-sm rounded-md bg-surface border border-default text-body-sm text-secondary">
              <CalendarDays size={16} />
              {rangeLabel}
            </span>
          )}
        </div>

        <div className="flex items-center gap-sm">
          <Button variant="secondary" onClick={() => setScheduleOpen((open) => !open)}>
            <Mail size={16} /> Schedule email
          </Button>
          <Button onClick={() => window.print()}>
            <Download size={16} /> Export PDF
          </Button>
        </div>
      </div>

      {scheduleOpen && (
        <div className="flex items-center gap-md bg-surface border border-default rounded-lg p-lg">
          <div className="flex-1">
            <p className="text-body-strong text-primary">Schedule report email</p>
            <p className="text-body-sm text-secondary">A weekly report will be prepared for your fleet team.</p>
          </div>
          <Button
            onClick={() => {
              setScheduled(true);
              setScheduleOpen(false);
            }}
          >
            Confirm schedule
          </Button>
          <button
            type="button"
            aria-label="Close"
            onClick={() => setScheduleOpen(false)}
            className="text-secondary hover:text-primary"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {scheduled && <p className="text-body-sm text-safe">Weekly report schedule saved.</p>}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-md">
        <StatCard label="Trips" value="846" change="+6% vs last week" direction="up" />
        <StatCard label="Distance" value="12,480" suffix="km" change="+4% vs last week" direction="up" />
        <StatCard label="Alerts per 100 KM" value="0.38" change="Down 12% vs last week" direction="down" />
        <StatCard label="Fleet risk" value="41" suffix="· Low" change="Down 3 vs last week" direction="down" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.55fr_1fr] gap-md">
        <section className="bg-surface border border-default rounded-lg p-lg">
          <div className="flex items-start justify-between gap-md flex-wrap">
            <h3 className="text-h3 text-primary">Alerts by day</h3>
            <div className="flex items-center gap-md">
              <span className="inline-flex items-center gap-xs text-caption text-secondary">
                <span className="w-2 h-2 rounded-full" style={{ background: 'rgb(var(--danger-default))' }} />
                Drowsiness
              </span>
              <span className="inline-flex items-center gap-xs text-caption text-secondary">
                <span className="w-2 h-2 rounded-full" style={{ background: 'rgb(var(--warning-default))' }} />
                Phone use
              </span>
            </div>
          </div>
          <DailyBars />
        </section>

        <section className="bg-surface border border-default rounded-lg p-lg flex flex-col gap-lg">
          <h3 className="text-h3 text-primary">Alerts by type</h3>
          <TypeBars />
          <div className="border-t border-default pt-lg flex flex-col gap-xs">
            <p className="text-overline uppercase text-secondary">Peak time</p>
            <p className="text-h2 text-primary">06:00 – 08:00</p>
            <p className="text-body-sm text-secondary">
              41% of drowsiness alerts happen on early morning shifts.
            </p>
          </div>
        </section>
      </div>

      <section className="bg-surface border border-default rounded-lg p-lg">
        <div className="flex items-start justify-between gap-md flex-wrap">
          <h3 className="text-h3 text-primary">Drivers to coach this week</h3>
          <span className="text-caption text-secondary">Sorted by change in risk</span>
        </div>

        <ul className="flex flex-col mt-sm">
          {COACHING.map((driver) => (
            <li
              key={driver.name}
              className="flex items-center gap-md py-md border-t border-default flex-wrap"
            >
              <span className="w-8 h-8 rounded-full bg-raised text-secondary grid place-items-center text-caption shrink-0">
                {driver.initials}
              </span>
              <div className="flex-1 min-w-[180px]">
                <p className="text-body-strong text-primary">{driver.name}</p>
                <p className="text-body-sm text-secondary">{driver.note}</p>
              </div>
              <span className="text-body-sm text-danger ml-auto">{driver.delta}</span>
              <StatusBadge level={driver.level} score={driver.score} />
              <button
                type="button"
                onClick={() => window.alert(`Coaching details for ${driver.name}`)}
                className="inline-flex items-center gap-2xs text-body-sm text-accent-text hover:underline"
              >
                Coach <ChevronRight size={14} />
              </button>
            </li>
          ))}
        </ul>
      </section>
    </DashboardLayout>
  );
}
