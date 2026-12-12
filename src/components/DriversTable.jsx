import { ArrowDown, ArrowUp, ArrowUpDown, ChevronRight } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { useLanguage } from '../i18n/LanguageContext';

const th = 'px-md text-left text-overline uppercase text-secondary font-semibold';

function SortGlyph({ column, sort }) {
  if (sort.key !== column) return <ArrowUpDown size={12} />;
  return (
    <span className="inline-flex items-center gap-2xs">
      {sort.dir === 'desc' ? <ArrowDown size={12} /> : <ArrowUp size={12} />}
      <ArrowUpDown size={12} />
    </span>
  );
}

// Figma: A2 Drivers > table (header 44 raised, rows 56, columns 18 / 23 / 19 / 17 / 23 %)
export default function DriversTable({ rows = [], sort, onSort, onOpen }) {
  const { t } = useLanguage();
  return (
    <div className="bg-surface border border-default rounded-lg overflow-hidden">
      <table className="w-full table-fixed">
        <colgroup>
          <col className="w-[18%]" />
          <col className="w-[23%]" />
          <col className="w-[19%]" />
          <col className="w-[17%]" />
          <col className="w-[23%]" />
        </colgroup>
        <thead>
          <tr className="h-[44px] bg-raised">
            <th className={th}>
              <button type="button" onClick={() => onSort?.('lastTrip')} className="inline-flex items-center gap-2xs uppercase hover:text-primary">
                {t('tbl.lastTrip')} <SortGlyph column="lastTrip" sort={sort} />
              </button>
            </th>
            <th className={th}>{t('tbl.driver')}</th>
            <th className={th}>{t('tbl.tripsAlerts30')}</th>
            <th className={th}>
              <button type="button" onClick={() => onSort?.('risk')} className="inline-flex items-center gap-2xs uppercase hover:text-primary">
                {t('tbl.avgRisk')} <SortGlyph column="risk" sort={sort} />
              </button>
            </th>
            <th className={th}><span className="sr-only">Action</span></th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr className="h-[56px] border-t border-default">
              <td colSpan={5} className="px-md text-body-sm text-secondary">{t('drv.empty')}</td>
            </tr>
          )}
          {rows.map((driver) => {
            const pending = driver.pending;
            return (
              <tr
                key={driver.id}
                onClick={() => onOpen?.(driver)}
                className="h-[56px] border-t border-default hover:bg-raised cursor-pointer"
              >
                <td className="px-md text-body-sm text-primary">{driver.lastTrip || '—'}</td>
                <td className="px-md text-body-strong text-primary">{driver.name}</td>
                <td className="px-md text-body-sm text-secondary">
                  {pending
                    ? 'Invite sent today'
                    : `${driver.trips} trips · ${driver.alerts} ${driver.alerts === 1 ? 'alert' : 'alerts'}`}
                </td>
                <td className="px-md">
                  {pending
                    ? <StatusBadge level="INVITE_PENDING" />
                    : <StatusBadge level={driver.level} score={driver.risk} />}
                </td>
                <td className="px-md">
                  <span className="inline-flex items-center gap-2xs text-label text-primary">
                    {pending ? t('tbl.resendInvite') : t('tbl.viewDriver')}
                    <ChevronRight size={14} className="text-secondary" />
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
