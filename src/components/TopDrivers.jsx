import { ChevronRight } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { useLanguage } from '../i18n/LanguageContext';

export default function TopDrivers({ drivers = [], onOpen, onViewAll, className = '' }) {
  const { t } = useLanguage();
  return (
    <div className={`bg-surface border border-default rounded-lg p-lg ${className}`}>
      <div className="flex justify-between items-center mb-md">
        <h3 className="text-h3 text-primary">{t('ov.topDrivers')}</h3>
                   <button type="button" onClick={() => onViewAll?.()} className="text-label text-secondary hover:text-primary">
          {t('ov.viewAll')}
        </button>
      </div>

      <div className="flex flex-col gap-sm">
        {drivers.map((d) => {
          const score = Number(d.riskScore ?? 0);

          const level =
            score >= 70 ? 'HIGH' :
            score >= 40 ? 'MEDIUM' :
            'LOW';

          return (
            <button
              key={d.id}
              type="button"
              onClick={() => onOpen?.(d)}
              className="flex items-center justify-between gap-sm p-md rounded-md border border-default hover:bg-raised text-left w-full"
            >
              <div className="flex flex-col gap-2xs items-start">
                <p className="text-body-strong text-primary">{d.name}</p>

                <p className="text-caption text-secondary">
                  {d.trips} {t('ov.tripsWord')} · {d.alerts} {t('ov.alertsWord')}
                </p>

                <StatusBadge level={level} score={score} />
              </div>

              <ChevronRight size={18} className="text-secondary" />
            </button>
          );
        })}
      </div>
    </div>
  );
}