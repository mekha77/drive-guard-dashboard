import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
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
import { getReport, updateSettings } from '../services/api';

// A4 Reports: fleet performance and safety insights, read from GET /reports.

const PERIODS = [
  { value: 'WEEK', label: 'Week' },
  { value: 'MONTH', label: 'Month' },
  { value: 'CUSTOM', label: 'Custom' },
];

const PREVIOUS = { WEEK: 'last week', MONTH: 'last month', CUSTOM: 'the day before' };
const COACH_TITLE = { WEEK: 'this week', MONTH: 'this month', CUSTOM: 'on this day' };

const CHART_HEIGHT = 200;

// "2026-10-13" is a calendar date, so it is read and shown as UTC to avoid shifting a day.
const asDate = (iso) => new Date(`${iso}T00:00:00Z`);
const fmt = (iso, options) => asDate(iso).toLocaleDateString('en-GB', { timeZone: 'UTC', ...options });

function rangeLabel(from, to) {
  if (from === to) return fmt(from, { day: 'numeric', month: 'short', year: 'numeric' });
  return `${fmt(from, { day: 'numeric', month: 'short' })} – ${fmt(to, { day: 'numeric', month: 'short', year: 'numeric' })}`;
}

const initials = (name) =>
  name.split(' ').filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join('');

const titleCase = (text) => text.charAt(0) + text.slice(1).toLowerCase();

// goodWhen: which direction is an improvement for this number.
function StatCard({ label, value, suffix, change, goodWhen }) {
  let note = 'No earlier data to compare';
  let Icon = null;
  let tone = 'text-secondary';
  if (change) {
    note = change.text;
    if (change.amount !== 0) {
      Icon = change.amount > 0 ? ArrowUpRight : ArrowDownRight;
      tone = (change.amount > 0) === (goodWhen === 'up') ? 'text-safe' : 'text-danger';
    }
  }
  return (
    <div className="flex flex-col gap-xs bg-surface border border-default rounded-lg p-lg">
      <p className="text-overline uppercase text-secondary">{label}</p>
      <p className="text-display-score text-primary">
        {value}
        {suffix && <span className="text-h3 text-secondary"> {suffix}</span>}
      </p>
      <p className={`flex items-center gap-2xs text-body-sm ${tone}`}>
        {Icon && <Icon size={14} />}
        {note}
      </p>
    </div>
  );
}

function DailyBars({ days, period }) {
  const max = Math.max(1, ...days.map((d) => d.drowsiness + d.phone));
  const label = (date) => {
    if (period === 'WEEK') return fmt(date, { weekday: 'short' });
    if (period === 'MONTH') return fmt(date, { day: 'numeric' });
    return fmt(date, { day: 'numeric', month: 'short' });
  };
  return (
    <div
      className="flex items-end justify-between gap-sm pt-lg"
      style={{ height: CHART_HEIGHT + 40 }}
      role="img"
      aria-label="Alerts by day, stacked by alert type"
    >
      {days.map(({ date, drowsiness, phone }) => {
        const total = drowsiness + phone;
        const totalHeight = Math.round((total / max) * CHART_HEIGHT);
        const drowsyHeight = total ? Math.round((drowsiness / total) * totalHeight) : 0;
        return (
          <div key={date} className="flex-1 flex flex-col items-center justify-end gap-xs h-full">
            <div
              className="w-full max-w-[32px] flex flex-col justify-end rounded-t-sm overflow-hidden"
              style={{ height: totalHeight }}
              title={`${total} alerts`}
            >
              <div style={{ height: totalHeight - drowsyHeight, background: 'rgb(var(--warning-default))' }} />
              <div style={{ height: drowsyHeight, background: 'rgb(var(--danger-default))' }} />
            </div>
            <span className="text-caption text-secondary">{label(date)}</span>
          </div>
        );
      })}
    </div>
  );
}

function TypeBars({ counts }) {
  const rows = [
    { name: 'Drowsiness', count: counts.drowsiness, color: 'rgb(var(--danger-default))' },
    { name: 'Phone use', count: counts.phone, color: 'rgb(var(--warning-default))' },
  ];
  const max = Math.max(1, ...rows.map((row) => row.count));
  return (
    <div className="flex flex-col gap-md">
      {rows.map(({ name, count, color }) => (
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
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const dateParam = /^\d{4}-\d{2}-\d{2}$/.test(searchParams.get('date') || '') ? searchParams.get('date') : '';
  const [period, setPeriod] = useState(dateParam ? 'CUSTOM' : 'WEEK');
    const [customDate, setCustomDate] = useState(dateParam);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [scheduled, setScheduled] = useState(false);
  const [scheduleError, setScheduleError] = useState('');
    // A new ?date= link (from the top bar) while this page is already open.
  useEffect(() => {
    if (dateParam) {
      setPeriod('CUSTOM');
      setCustomDate(dateParam);
    }
  }, [dateParam]);
  useEffect(() => {
    if (period === 'CUSTOM' && !customDate) {
      setReport(null);
      setError('');
      setLoading(false);
      return undefined;
    }

    let alive = true;
    setLoading(true);
    setError('');
    getReport({ period, date: customDate })
      .then((res) => { if (alive) setReport(res); })
      .catch((err) => { if (alive) { setReport(null); setError(err.message); } })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [period, customDate]);

  const confirmSchedule = async () => {
    setScheduleError('');
    try {
      await updateSettings({ weekly: true });
      setScheduled(true);
      setScheduleOpen(false);
    } catch (err) {
      setScheduleError(err.message);
    }
  };

  const label = report
    ? rangeLabel(report.from, report.to)
    : period === 'CUSTOM' ? 'Choose a date' : '…';
  const vs = PREVIOUS[period];

  const pctChange = (kpi) =>
    kpi.changePct === null
      ? null
      : { amount: kpi.changePct, text: `${kpi.changePct > 0 ? '+' : ''}${kpi.changePct}% vs ${vs}` };

  const kpis = report?.kpis;
  const risk = kpis?.fleetRisk;
  const riskChange = risk && risk.change !== null
    ? { amount: risk.change, text: `${risk.change > 0 ? 'Up' : risk.change < 0 ? 'Down' : 'No change'}${risk.change ? ` ${Math.abs(risk.change)}` : ''} vs ${vs}` }
    : null;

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
              {label}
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
            {scheduleError && <p className="text-body-sm text-danger">{scheduleError}</p>}
          </div>
          <Button onClick={confirmSchedule}>Confirm schedule</Button>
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

      {error ? (
        <p className="text-body text-secondary">{error}</p>
      ) : loading ? (
        <p className="text-body text-secondary">Loading…</p>
      ) : !report ? (
        <p className="text-body text-secondary">Pick a date to see its report.</p>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-md">
            <StatCard label="Trips" value={kpis.trips.value.toLocaleString('en-US')} change={pctChange(kpis.trips)} goodWhen="up" />
            <StatCard label="Distance" value={kpis.distanceKm.value.toLocaleString('en-US')} suffix="km" change={pctChange(kpis.distanceKm)} goodWhen="up" />
            <StatCard label="Alerts per 100 KM" value={kpis.alertsPer100Km.value} change={pctChange(kpis.alertsPer100Km)} goodWhen="down" />
            <StatCard
              label="Fleet risk"
              value={risk.value ?? '—'}
              suffix={risk.level ? `· ${titleCase(risk.level)}` : undefined}
              change={riskChange}
              goodWhen="down"
            />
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
              <DailyBars days={report.alertsByDay} period={report.period} />
            </section>

            <section className="bg-surface border border-default rounded-lg p-lg flex flex-col gap-lg">
              <h3 className="text-h3 text-primary">Alerts by type</h3>
              <TypeBars counts={report.alertsByType} />
              <div className="border-t border-default pt-lg flex flex-col gap-xs">
                <p className="text-overline uppercase text-secondary">Peak time</p>
                {report.peakTime ? (
                  <>
                    <p className="text-h2 text-primary">{report.peakTime.from} – {report.peakTime.to}</p>
                    <p className="text-body-sm text-secondary">
                      {report.peakTime.sharePct}% of drowsiness alerts happen in this window.
                    </p>
                  </>
                ) : (
                  <p className="text-body-sm text-secondary">No drowsiness alerts in this period.</p>
                )}
              </div>
            </section>
          </div>

          <section className="bg-surface border border-default rounded-lg p-lg">
            <div className="flex items-start justify-between gap-md flex-wrap">
              <h3 className="text-h3 text-primary">Drivers to coach {COACH_TITLE[report.period]}</h3>
              <span className="text-caption text-secondary">Sorted by change in risk</span>
            </div>

            {report.coaching.length === 0 ? (
              <p className="text-body-sm text-secondary mt-sm">No driver needs coaching in this period.</p>
            ) : (
              <ul className="flex flex-col mt-sm">
                {report.coaching.map((driver) => (
                  <li
                    key={driver.id}
                    className="flex items-center gap-md py-md border-t border-default flex-wrap"
                  >
                    <span className="w-8 h-8 rounded-full bg-raised text-secondary grid place-items-center text-caption shrink-0">
                      {initials(driver.name)}
                    </span>
                    <div className="flex-1 min-w-[180px]">
                      <p className="text-body-strong text-primary">{driver.name}</p>
                      <p className="text-body-sm text-secondary">{driver.note}</p>
                    </div>
                    <span className="text-body-sm text-danger ml-auto">
                      {driver.delta === null ? 'No earlier data' : `+${driver.delta} vs ${vs}`}
                    </span>
                    <StatusBadge level={driver.level} score={driver.score} />
                    <button
                      type="button"
                      onClick={() => navigate(`/drivers/${driver.id}`)}
                      className="inline-flex items-center gap-2xs text-body-sm text-accent-text hover:underline"
                    >
                      Coach <ChevronRight size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </DashboardLayout>
  );
}