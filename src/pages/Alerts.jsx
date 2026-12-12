import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Filter } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import AlertFilters from '../components/AlertFilters';
import AlertHistoryTable from '../components/AlertHistoryTable';
import Button from '../components/Button';
import { ALERT_TYPES, SEVERITIES } from '../data/alerts';
import { getAlerts } from '../services/api';
import { useLanguage } from '../i18n/LanguageContext';

const PAGE_SIZE = 9;

const DEFAULT_FILTERS = {
  range: 'WEEK',
  driverIds: [],
  types: ALERT_TYPES.map((t) => t.value),
  severities: SEVERITIES.map((s) => s.value),
};

function rangeBounds(range, today) {
  const from = new Date(today);
  from.setHours(0, 0, 0, 0);
  const to = new Date(today);
  to.setHours(23, 59, 59, 999);
  if (range === 'TODAY') return [from.getTime(), to.getTime()];
  from.setDate(from.getDate() - (range === 'MONTH' ? 29 : 6));
  return [from.getTime(), to.getTime()];
}

const dayMonth = (d) =>
  d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'Africa/Cairo' });

const dayNumber = (d) =>
  d.toLocaleDateString('en-GB', { day: 'numeric', timeZone: 'Africa/Cairo' });

const monthName = (d) =>
  d.toLocaleDateString('en-GB', { month: 'short', timeZone: 'Africa/Cairo' });

const timeLabel = (iso) =>
  new Date(iso).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Africa/Cairo',
  });

const NoMatches = ({ onClear }) => {
  const { t } = useLanguage();
  return (
  <div className="flex flex-col items-center justify-center gap-xs min-h-[352px] px-lg text-center bg-surface border border-default rounded-lg">
    <span className="w-[44px] h-[44px] rounded-md bg-raised border border-default grid place-items-center text-secondary">
      <Filter size={20} />
    </span>
    <p className="text-h3 text-primary mt-sm">{t('alerts.noMatch')}</p>
    <p className="text-body-sm text-secondary">{t('alerts.noMatchHint')}</p>
    <Button variant="secondary" className="mt-md" onClick={onClear}>{t('alerts.clearFilters')}</Button>
  </div>
  );
};

// A3 Alerts - History
export default function Alerts() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [data, setData] = useState({ alerts: [], drivers: [], today: new Date().toISOString() });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { alerts, drivers, today } = data;

  useEffect(() => {
    let alive = true;
    getAlerts({ days: 30 })
      .then((res) => { if (alive) setData(res); })
      .catch((err) => { if (alive) setError(err.message); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);

  const driverName = useMemo(
    () => Object.fromEntries(drivers.map((d) => [d.id, d.name])),
    [drivers],
  );

  const matches = (alert, f, ignoreDrivers = false) => {
    const [from, to] = rangeBounds(f.range, today);
    const at = new Date(alert.at).getTime();
    if (at < from || at > to) return false;
    if (!f.types.includes(alert.type)) return false;
    if (!f.severities.includes(alert.severity)) return false;
    if (!ignoreDrivers && f.driverIds.length && !f.driverIds.includes(alert.driverId)) return false;
    return true;
  };

  const countAlerts = (f) => alerts.filter((a) => matches(a, f)).length;

  const countByDriver = (f) => {
    const counts = {};
    alerts.forEach((a) => {
      if (matches(a, f, true)) counts[a.driverId] = (counts[a.driverId] || 0) + 1;
    });
    return counts;
  };

  const filtered = useMemo(() => alerts.filter((a) => matches(a, filters)), [alerts, filters]);

  const total = filtered.length;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const start = (current - 1) * PAGE_SIZE;
  const rows = filtered.slice(start, start + PAGE_SIZE).map((a) => ({
    id: a.id,
    time: timeLabel(a.at),
    driver: driverName[a.driverId] || t('alerts.unknownDriver'),
    type: a.type,
    severity: a.severity,
    tripId: a.tripId,
  }));

  const [from, to] = rangeBounds(filters.range, today);
  const rangeStart = new Date(from);
  const rangeEnd = new Date(to);
  const dateLabel =
    filters.range === 'TODAY'
      ? dayMonth(rangeEnd)
      : monthName(rangeStart) === monthName(rangeEnd)
        ? `${dayNumber(rangeStart)} - ${dayMonth(rangeEnd)}`
        : `${dayMonth(rangeStart)} - ${dayMonth(rangeEnd)}`;

  const typeName = (value) => t(value === 'PHONE_USE' ? 'type.phone' : 'type.drowsiness');

  const driverLabel = filters.driverIds.length === 0
    ? t('filter.driver') + ': ' + t('alerts.all')
    : t('filter.driver') + ': ' + filters.driverIds.length + ' ' + t('alerts.selected');

  const typeLabel = filters.types.length === ALERT_TYPES.length
    ? t('filter.type') + ': ' + t('alerts.all')
    : t('filter.type') + ': ' + (ALERT_TYPES.filter((a) => filters.types.includes(a.value)).map((a) => typeName(a.value)).join(', ') || t('alerts.none'));

  const severityLabel = filters.severities.length === SEVERITIES.length
    ? t('filter.severity') + ': ' + t('alerts.all')
    : t('filter.severity') + ': ' + (SEVERITIES.filter((a) => filters.severities.includes(a.value)).map((a) => t('sev.' + a.value)).join(', ') || t('alerts.none'));

  const apply = (next) => {
    setFilters(next);
    setPage(1);
  };

  const clear = () => apply(DEFAULT_FILTERS);

  const exportCsv = () => {
    const head = [t('tbl.dateTime'), t('tbl.driver'), t('tbl.type'), t('tbl.severity'), t('tbl.trip')];
    const lines = filtered.map((a) => [
      timeLabel(a.at),
      driverName[a.driverId] || t('alerts.unknownDriver'),
      typeName(a.type),
      t('sev.' + a.severity),
      a.tripId,
    ]);
    const csv = [head, ...lines]
      .map((cols) => cols.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
      .join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    const slug = dateLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    link.download = `drive-guard-alerts-${slug}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <DashboardLayout title="page.alertHistory" active="alerts">
      <AlertFilters
        filters={filters}
        dateLabel={dateLabel}
        driverLabel={driverLabel}
        typeLabel={typeLabel}
        severityLabel={severityLabel}
        drivers={drivers}
        countAlerts={countAlerts}
        countByDriver={countByDriver}
        onApply={apply}
        onClear={clear}
        onExport={exportCsv}
      />

      {error ? (
        <p className="text-body text-secondary">{error}</p>
      ) : loading ? (
        <p className="text-body text-secondary">Loading...</p>
      ) : total === 0 ? (
        <NoMatches onClear={clear} />
      ) : (
        <>
          <AlertHistoryTable rows={rows} onViewTrip={(id) => navigate(`/trips/${id}`)} />
          <div className="flex items-center justify-between">
            <p className="text-body-sm text-secondary">
              {t('alerts.showing')} {start + 1}-{Math.min(start + PAGE_SIZE, total)} {t('alerts.of')} {total} {t('alerts.alertsWord')} {t('alerts.suffix.' + filters.range.toLowerCase())}
            </p>
            <div className="flex gap-sm">
              <Button
                variant="secondary"
                className="bg-raised"
                disabled={current === 1}
                onClick={() => setPage(current - 1)}
              >
                <ChevronLeft size={16} />{t('alerts.prev')}
              </Button>
              <Button
                variant="secondary"
                className="bg-raised"
                disabled={current === pageCount}
                onClick={() => setPage(current + 1)}
              >
                {t('alerts.next')}<ChevronRight size={16} />
              </Button>
            </div>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}