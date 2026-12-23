import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import { CATEGORY_BADGE_STYLES } from '../../data/constants';

const STATUS_MAP = {
  Approved: {
    classes:
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800',
    dot: 'bg-emerald-500',
    Icon: CheckCircle2,
  },
  Pending: {
    classes:
      'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800',
    dot: 'bg-amber-500',
    Icon: Clock,
  },
  Rejected: {
    classes:
      'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800',
    dot: 'bg-red-500',
    Icon: XCircle,
  },
};

export function StatusBadge({ status, showIcon = true, size = 'sm' }) {
  const cfg = STATUS_MAP[status] || STATUS_MAP.Pending;
  const Icon = cfg.Icon;
  const sizeClass = size === 'md' ? 'px-3 py-1 text-xs' : 'px-2.5 py-0.5 text-[11px]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold whitespace-nowrap ${cfg.classes} ${sizeClass}`}
    >
      {showIcon ? (
        <Icon className={size === 'md' ? 'w-3.5 h-3.5' : 'w-3 h-3'} />
      ) : (
        <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      )}
      {status}
    </span>
  );
}

export function CategoryBadge({ category }) {
  const style = CATEGORY_BADGE_STYLES[category] || CATEGORY_BADGE_STYLES.Other;
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-lg border text-[11px] font-medium whitespace-nowrap ${style}`}
    >
      {category}
    </span>
  );
}
