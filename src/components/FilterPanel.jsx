import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import Button from './Button';
import FilterCheckbox from './FilterCheckbox';
import { useLanguage } from '../i18n/LanguageContext';
import { ALERT_TYPES, DATE_RANGES, SEVERITIES } from '../data/alerts';

// Figma: A3 Alerts – History > Filter alerts (440 wide, opens under the filter pills)
const section = 'flex flex-col gap-xs';
const sectionLabel = 'text-overline uppercase text-secondary';
const chip = (on) =>
  `h-[40px] px-md rounded-full border text-label transition-colors ${
    on ? 'bg-accent text-on-accent border-accent' : 'bg-surface text-primary border-default hover:bg-raised'}`;

export default function FilterPanel({
  filters,
  drivers,
  countAlerts,
  countByDriver,
  onApply,
  onCancel,
  onClearAll,
}) {
  const { t } = useLanguage();
  const [draft, setDraft] = useState(filters);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onCancel();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel]);

  const perDriver = countByDriver(draft);
  const total = countAlerts(draft);

  const toggle = (key, value) =>
    setDraft((d) => ({
      ...d,
      [key]: d[key].includes(value) ? d[key].filter((v) => v !== value) : [...d[key], value],
    }));

  const search = query.trim().toLowerCase();
  const list = drivers
    .filter((d) => d.name.toLowerCase().includes(search))
    .sort((a, b) => (perDriver[b.id] || 0) - (perDriver[a.id] || 0) || a.name.localeCompare(b.name));

  return (
    <div
      role="dialog"
      aria-label="Filter alerts"
      className="absolute left-0 top-[calc(100%+8px)] z-30 w-[440px] rounded-lg border border-default bg-raised shadow-lg"
    >
      <div className="flex flex-col gap-md p-lg">
        <div className="flex items-center justify-between">
          <h3 className="text-h3 text-primary">{t('filter.title')}</h3>
          <button
            type="button"
            onClick={onClearAll}
            className="text-body-sm text-secondary hover:text-primary"
          >
            {t('filter.clearAll')}
          </button>
        </div>

        <div className={section}>
          <p className={sectionLabel}>{t('filter.date')}</p>
          <div className="flex gap-xs">
            {DATE_RANGES.map((r) => (
              <button
                key={r.value}
                type="button"
                aria-pressed={draft.range === r.value}
                onClick={() => setDraft({ ...draft, range: r.value })}
                className={chip(draft.range === r.value)}
              >
                {t('range.' + r.value)}
              </button>
            ))}
          </div>
        </div>

        <div className={section}>
          <p className={sectionLabel}>{t('filter.driver')}</p>
          <label className="flex items-center gap-xs h-tap-min px-md rounded-md border border-default bg-surface text-secondary focus-within:border-strong">
            <Search size={16} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('filter.search')}
              aria-label={t('filter.search')}
              className="flex-1 min-w-0 bg-transparent outline-none text-body-sm text-primary placeholder:text-secondary"
            />
          </label>
          <div className="flex flex-col max-h-[136px] overflow-y-auto pr-2xs">
            <FilterCheckbox
              label={t('filter.allDrivers')}
              meta={`${drivers.length}`}
              checked={draft.driverIds.length === 0}
              onChange={() => setDraft({ ...draft, driverIds: [] })}
            />
            {list.map((d) => (
              <FilterCheckbox
                key={d.id}
                label={d.name}
                meta={`${perDriver[d.id] || 0} alerts`}
                checked={draft.driverIds.includes(d.id)}
                onChange={() => toggle('driverIds', d.id)}
              />
            ))}
          </div>
        </div>

        <div className={section}>
          <p className={sectionLabel}>{t('filter.type')}</p>
          {ALERT_TYPES.map((type) => (
            <FilterCheckbox
              key={type.value}
              label={t(type.value === 'PHONE_USE' ? 'type.phone' : 'type.drowsiness')}
              checked={draft.types.includes(type.value)}
              onChange={() => toggle('types', type.value)}
            />
          ))}
        </div>

        <div className={section}>
          <p className={sectionLabel}>{t('filter.severity')}</p>
          <div className="flex gap-xs">
            {SEVERITIES.map((s) => (
              <button
                key={s.value}
                type="button"
                aria-pressed={draft.severities.includes(s.value)}
                onClick={() => toggle('severities', s.value)}
                className={chip(draft.severities.includes(s.value))}
              >
                {t('sev.' + s.value)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-sm border-t border-default p-lg">
        <Button variant="secondary" onClick={onCancel}>{t('common.cancel')}</Button>
        <Button onClick={() => onApply(draft)}>{t('filter.show')} {total} {t('alerts.alertsWord')}</Button>
      </div>
    </div>
  );
}
