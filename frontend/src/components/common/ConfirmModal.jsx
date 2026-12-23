import { AlertTriangle, CheckCircle2, Info, Trash2 } from 'lucide-react';
import { Modal } from './Modal';

export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'primary', // primary | success | danger | warning
}) {
  const configs = {
    success: {
      icon: CheckCircle2,
      iconWrap: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300',
      btnClass: 'btn-success',
    },
    danger: {
      icon: Trash2,
      iconWrap: 'bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-300',
      btnClass: 'btn-danger',
    },
    warning: {
      icon: AlertTriangle,
      iconWrap: 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-300',
      btnClass: 'btn-primary bg-amber-600 hover:bg-amber-700',
    },
    primary: {
      icon: Info,
      iconWrap: 'bg-blue-50 text-royal-600 dark:bg-blue-950/60 dark:text-blue-300',
      btnClass: 'btn-primary',
    },
  };

  const cfg = configs[variant] || configs.primary;
  const Icon = cfg.icon;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      maxWidth="max-w-md"
      footer={
        <>
          <button type="button" onClick={onClose} className="btn-secondary">
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm?.();
              onClose?.();
            }}
            className={cfg.btnClass}
          >
            {confirmLabel}
          </button>
        </>
      }
    >
      <div className="flex items-start gap-4">
        <div className={`shrink-0 p-3 rounded-xl ${cfg.iconWrap}`}>
          <Icon className="w-6 h-6" />
        </div>
        <div className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed pt-0.5">
          {message}
        </div>
      </div>
    </Modal>
  );
}
