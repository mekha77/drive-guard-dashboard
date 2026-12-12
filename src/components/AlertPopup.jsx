import { useNavigate } from 'react-router-dom';
import { X, EyeOff, Smartphone } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

// A2.1 / A2.2 New alert popup. The UI is ready; wiring it to a live stream needs
// real-time or polling from the backend, so it is shown from sample data for now.

const KINDS = {
  DROWSINESS: { titleKey: 'popup.drowsiness', Icon: EyeOff, tint: 'bg-danger-subtle text-danger' },
  PHONE_USE: { titleKey: 'popup.phone', Icon: Smartphone, tint: 'bg-warning-subtle text-warning' },
};

export default function AlertPopup({ alert, onDismiss }) {
  const navigate = useNavigate();
  const { t } = useLanguage();
  if (!alert) return null;

  const kind = KINDS[alert.type] ?? KINDS.DROWSINESS;
  const { Icon } = kind;

  return (
    <div
      role="alert"
      className="fixed top-[88px] right-xl z-40 w-[420px] rounded-lg border border-default bg-raised shadow-xl overflow-hidden flex"
    >
      <span className="w-[4px] bg-danger-solid shrink-0" />

      <div className="flex-1 p-lg flex flex-col gap-sm">
        <div className="flex items-start gap-md">
          <span className={`grid place-items-center w-[40px] h-[40px] rounded-md shrink-0 ${kind.tint}`}>
            <Icon size={20} />
          </span>

          <div className="flex-1 min-w-0">
            <div className="flex items-baseline justify-between gap-sm">
              <p className="text-body-strong text-primary">{t(kind.titleKey)}</p>
              <p className="text-caption text-secondary whitespace-nowrap">{alert.ago ?? t('popup.justNow')}</p>
            </div>
            <p className="text-body-sm text-primary mt-2xs">
              {alert.driverName}
              {alert.route ? ` · ${alert.route}` : ''}
            </p>
          </div>

          <button type="button" onClick={onDismiss} aria-label="Close alert" className="text-secondary hover:text-primary -mt-2xs">
            <X size={16} />
          </button>
        </div>

        <p className="text-body-sm text-secondary">{alert.message ?? t('popup.after')}</p>

        <div className="flex items-center gap-sm">
          <button
            type="button"
            onClick={() => alert.tripId && navigate(`/trips/${alert.tripId}${alert.demo ? '?demo=1' : ''}`)}
            className="h-[36px] px-md rounded-md bg-accent text-on-accent text-label"
          >
            {t('popup.viewTrip')}
          </button>
          <button type="button" onClick={onDismiss} className="h-[36px] px-md text-label text-secondary hover:text-primary">
            {t('popup.dismiss')}
          </button>
        </div>
      </div>
    </div>
  );
}
