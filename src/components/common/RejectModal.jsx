import { useEffect, useState } from 'react';
import { AlertCircle, XCircle } from 'lucide-react';
import { Modal } from './Modal';
import { QUICK_REJECTION_REASONS } from '../../data/constants';
import { formatINR } from '../../utils/formatters';

export function RejectModal({ isOpen, expense, onClose, onSubmit }) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setReason('');
      setError('');
    }
  }, [isOpen, expense?.id]);

  const handleConfirm = () => {
    const trimmed = reason.trim();
    if (trimmed.length < 6) {
      setError('Please provide a clear rejection reason (at least 6 characters).');
      return;
    }
    onSubmit?.(expense.id, trimmed);
    onClose?.();
  };

  return (
    <Modal
      isOpen={isOpen && Boolean(expense)}
      onClose={onClose}
      title="Reject Expense Request"
      subtitle={expense ? `${expense.id} • ${expense.vendor} • ${formatINR(expense.amount)}` : ''}
      maxWidth="max-w-lg"
      footer={
        <>
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button type="button" onClick={handleConfirm} className="btn-danger">
            <XCircle className="w-4 h-4" />
            Confirm Rejection
          </button>
        </>
      }
    >
      {expense && (
        <div className="space-y-4">
          <div className="rounded-xl bg-red-50/80 dark:bg-red-950/30 border border-red-200/80 dark:border-red-900/60 p-3.5 text-xs text-red-800 dark:text-red-200">
            This will mark <strong>{expense.id}</strong> by <strong>{expense.employee}</strong> as{' '}
            <strong>Rejected</strong>, remove it from the pending queue, and notify the submitter
            with your reason.
          </div>

          <div>
            <span className="label-text">Quick Reasons</span>
            <div className="flex flex-wrap gap-1.5 mt-1.5">
              {QUICK_REJECTION_REASONS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    setReason(item);
                    setError('');
                  }}
                  className={`text-left text-[11px] px-2.5 py-1.5 rounded-lg border transition-colors ${
                    reason === item
                      ? 'bg-red-600 text-white border-red-600'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-red-300 hover:text-red-700 dark:hover:text-red-300'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="rejection-reason" className="label-text">
              Rejection Reason <span className="text-red-500">*</span>
            </label>
            <textarea
              id="rejection-reason"
              rows={4}
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                if (error) setError('');
              }}
              placeholder="Explain why this reimbursement request cannot be approved and what action is needed..."
              className="input-field resize-none"
            />
            {error && (
              <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                <AlertCircle className="w-3.5 h-3.5" />
                {error}
              </p>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}
