import { ArrowUpDown, ChevronRight, EyeOff, Smartphone } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { useLanguage } from '../i18n/LanguageContext';

const typeIcon = { DROWSINESS: EyeOff, PHONE_USE: Smartphone };
const typeLabel = { DROWSINESS: 'Drowsiness', PHONE_USE: 'Phone use' };

const th = 'px-md text-left text-overline uppercase text-secondary font-semibold';

const SortMark = () => <ArrowUpDown size={12} className="ml-2xs inline-block align-[-1px]" />;

// Figma: A3 Alerts – History > table. Header row 44, rows 56.
export default function AlertHistoryTable({ rows, onViewTrip }) {
  const { t } = useLanguage();
  return (
    <div className="bg-surface border border-default rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="h-[44px] bg-raised">
              <th className={`${th} w-[200px]`}>{t('tbl.dateTime')}<SortMark /></th>
              <th className={`${th} w-[240px]`}>{t('tbl.driver')}</th>
              <th className={`${th} w-[200px]`}>{t('tbl.type')}<SortMark /></th>
              <th className={`${th} w-[190px]`}>{t('tbl.severity')}<SortMark /></th>
              <th className={th}>{t('tbl.trip')}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const Icon = typeIcon[r.type];
              return (
                <tr key={r.id} className="h-[56px] border-t border-default hover:bg-raised">
                  <td dir="ltr" className="px-md text-body-sm text-secondary">{r.time}</td>
                  <td className="px-md text-body-strong text-primary">{r.driver}</td>
                  <td className="px-md text-body-sm text-primary">
                    <span className="inline-flex items-center gap-xs">
                      {Icon && <Icon size={16} className="text-secondary" />}
                      {t(r.type === 'PHONE_USE' ? 'type.phone' : 'type.drowsiness')}
                    </span>
                  </td>
                  <td className="px-md"><StatusBadge level={r.severity} /></td>
                  <td className="px-md">
                    <button type="button" onClick={() => onViewTrip?.(r.tripId)} className="inline-flex items-center gap-2xs text-label text-primary hover:text-secondary">
                      {t('tbl.viewTrip')}<ChevronRight size={14} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
