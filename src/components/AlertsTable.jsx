import { EyeOff, Smartphone, ChevronRight } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { useLanguage } from '../i18n/LanguageContext';

const typeIcon = { Drowsiness: EyeOff, 'Phone use': Smartphone };
const typeKey = { Drowsiness: 'type.drowsiness', 'Phone use': 'type.phone' };
const th = 'px-md text-left text-overline uppercase text-secondary font-semibold';

export default function AlertsTable({ rows, onOpenTrip, onOpenHistory }) {
  const { t } = useLanguage();
  return (
    <div className="bg-surface border border-default rounded-lg p-lg">
      <div className="flex justify-between items-center mb-md">
        <h3 className="text-h3 text-primary">{t('ov.recentAlerts')}</h3>
                <button type="button" onClick={() => onOpenHistory?.()} className="text-label text-secondary hover:text-primary">{t('ov.openHistory')}</button>
      </div>
      <div className="overflow-x-auto rounded-md border border-default">
        <table className="w-full">
          <thead><tr className="h-[44px] bg-raised">
            <th className={th}>{t('tbl.dateTime')}</th><th className={th}>{t('tbl.driver')}</th><th className={th}>{t('tbl.type')}</th><th className={th}>{t('tbl.severity')}</th><th className={th}>{t('tbl.trip')}</th>
          </tr></thead>
          <tbody>{rows.map((r) => {
            const Icon = typeIcon[r.type];
            return (
              <tr key={`${r.time}-${r.tripId}`} className="h-[56px] border-t border-default hover:bg-raised">
                <td dir="ltr" className="px-md text-body-sm text-primary">{r.time}</td>
                <td className="px-md text-body-strong text-primary">{r.driver}</td>
                <td className="px-md text-body-sm text-primary"><span className="inline-flex items-center gap-xs">{Icon && <Icon size={16} />}{typeKey[r.type] ? t(typeKey[r.type]) : r.type}</span></td>
                <td className="px-md"><StatusBadge level={r.level} /></td>
                <td className="px-md"><button type="button" onClick={() => onOpenTrip?.(r)} className="inline-flex items-center gap-2xs text-label text-primary hover:underline underline-offset-4">{t('tbl.viewTrip')}<ChevronRight size={14} /></button></td>
              </tr>
            );
          })}</tbody>
        </table>
      </div>
    </div>
  );
}
