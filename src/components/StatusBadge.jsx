import { CircleCheck, TriangleAlert, CircleAlert } from 'lucide-react';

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
};

export default function StatusBadge({ level, score }) {
  const normalizedLevel = String(level || '').toUpperCase();

  const status = levels[normalizedLevel] || {
    cls: 'bg-raised text-secondary',
    label: 'Unknown',
    Icon: TriangleAlert,
  };

  const { cls, label, Icon } = status;

  return (
    <span className={`inline-flex items-center justify-center gap-xs w-badge h-badge rounded-full text-label ${cls}`}>
      {score != null ? `${score} · ${label}` : label}
      <Icon size={14} />
    </span>
  );
}