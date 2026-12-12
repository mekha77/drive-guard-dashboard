import { CircleCheck, TriangleAlert, CircleAlert, Clock } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

const levels = {
  LOW: {
    cls: 'bg-safe-solid text-on-safe',
    label: 'Low',
    Icon: CircleCheck,
  },
  MEDIUM: {
    cls: 'bg-warning-solid text-on-warning',
    label: 'Medium',
    Icon: TriangleAlert,
  },
  HIGH: {
    cls: 'bg-danger-solid text-on-danger',
    label: 'High',
    Icon: CircleAlert,
  },
  // Drivers list: an invited driver who has not installed the app yet.
  INVITE_PENDING: {
    cls: 'bg-info-solid text-on-info',
    label: 'Invite pending',
    Icon: Clock,
  },
};

export default function StatusBadge({ level, score }) {
  const { t } = useLanguage();
  const normalizedLevel = String(level || '').toUpperCase();

  const status = levels[normalizedLevel] || {
    cls: 'bg-raised text-secondary',
    label: t('level.unknown'),
    Icon: TriangleAlert,
  };

  const { cls, Icon } = status;
  const label = levels[normalizedLevel] ? t('level.' + normalizedLevel.toLowerCase()) : status.label;

  return (
    <span className={`inline-flex items-center justify-center gap-xs w-badge h-badge rounded-full text-label ${cls}`}>
      {score != null ? `${score} · ${label}` : label}
      <Icon size={14} />
    </span>
  );
}