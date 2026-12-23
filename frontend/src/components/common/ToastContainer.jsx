import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useExpenses } from '../../context/ExpenseContext';

const TOAST_STYLES = {
  success: {
    Icon: CheckCircle2,
    border: 'border-emerald-200 dark:border-emerald-800',
    iconColor: 'text-emerald-600 dark:text-emerald-400',
    bar: 'bg-emerald-500',
  },
  warning: {
    Icon: AlertTriangle,
    border: 'border-amber-200 dark:border-amber-800',
    iconColor: 'text-amber-600 dark:text-amber-400',
    bar: 'bg-amber-500',
  },
  error: {
    Icon: XCircle,
    border: 'border-red-200 dark:border-red-800',
    iconColor: 'text-red-600 dark:text-red-400',
    bar: 'bg-red-500',
  },
  info: {
    Icon: Info,
    border: 'border-blue-200 dark:border-blue-800',
    iconColor: 'text-royal-600 dark:text-blue-400',
    bar: 'bg-royal-600',
  },
};

export function ToastContainer() {
  const { toasts, dismissToast } = useExpenses();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2.5 w-[calc(100vw-2.5rem)] max-w-sm pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const cfg = TOAST_STYLES[toast.type] || TOAST_STYLES.info;
        const Icon = cfg.Icon;
        return (
          <div
            key={toast.id}
            className={`animate-toast pointer-events-auto relative overflow-hidden rounded-xl border ${cfg.border} bg-white dark:bg-slate-900 shadow-card-hover p-3.5 pr-9 flex items-start gap-3`}
          >
            <span className={`absolute left-0 inset-y-0 w-1 ${cfg.bar}`} />
            <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${cfg.iconColor}`} />
            <div className="min-w-0">
              {toast.title && (
                <p className="text-sm font-semibold text-slate-900 dark:text-white leading-tight">
                  {toast.title}
                </p>
              )}
              {toast.message && (
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {toast.message}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="absolute top-2.5 right-2.5 p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
