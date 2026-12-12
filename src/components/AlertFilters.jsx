import { useState } from 'react';
import { Calendar, TriangleAlert, Users, Filter, Download } from 'lucide-react';
import Button from './Button';
import FilterPill from './FilterPill';
import FilterPanel from './FilterPanel';
import { useLanguage } from '../i18n/LanguageContext';

// Figma: A3 Alerts – History > filter bar. All four pills open the same panel.
export default function AlertFilters({
  filters,
  dateLabel,
  driverLabel,
  typeLabel,
  severityLabel,
  drivers,
  countAlerts,
  countByDriver,
  onApply,
  onClear,
  onExport,
}) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const toggle = () => setOpen((o) => !o);

  return (
    <div className="relative flex items-center gap-sm">
      <div className="relative z-30 flex items-center gap-sm">
        <FilterPill icon={Calendar} label={dateLabel} open={open} onClick={toggle} aria-expanded={open} />
        <FilterPill icon={Users} label={driverLabel} open={open} onClick={toggle} aria-expanded={open} />
        <FilterPill icon={Filter} label={typeLabel} open={open} onClick={toggle} aria-expanded={open} />
        <FilterPill icon={TriangleAlert} label={severityLabel} open={open} onClick={toggle} aria-expanded={open} />
      </div>
      <Button className="ml-auto" onClick={onExport}>
        <Download size={16} />{t('alerts.exportCsv')}
      </Button>

      {open && (
        <>
          <div className="fixed inset-0 z-20" onClick={() => setOpen(false)} aria-hidden="true" />
          <FilterPanel
            filters={filters}
            drivers={drivers}
            countAlerts={countAlerts}
            countByDriver={countByDriver}
            onApply={(next) => {
              onApply(next);
              setOpen(false);
            }}
            onCancel={() => setOpen(false)}
            onClearAll={() => {
              onClear();
              setOpen(false);
            }}
          />
        </>
      )}
    </div>
  );
}
