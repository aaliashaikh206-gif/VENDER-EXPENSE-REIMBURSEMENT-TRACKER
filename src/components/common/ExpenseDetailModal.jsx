import {
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  Mail,
  Tag,
  Trash2,
  User,
  XCircle,
} from 'lucide-react';
import { Modal } from './Modal';
import { CategoryBadge, StatusBadge } from './StatusBadge';
import { ReceiptPreview } from './ReceiptPreview';
import { ROLES } from '../../data/constants';
import { formatDate, formatDateTime, formatINR, getInitials } from '../../utils/formatters';

export function ExpenseDetailModal({
  expense,
  role,
  onClose,
  onApprove,
  onReject,
  onDelete,
}) {
  if (!expense) return null;

  const isManager = role === ROLES.MANAGER;
  const isPending = expense.status === 'Pending';

  return (
    <Modal
      isOpen={Boolean(expense)}
      onClose={onClose}
      title={expense.id}
      subtitle={`Submitted on ${formatDateTime(expense.createdAt)}`}
      maxWidth="max-w-2xl"
      footer={
        <div className="w-full flex flex-wrap items-center justify-between gap-2">
          <div>
            {onDelete && (
              <button
                type="button"
                onClick={() => onDelete(expense)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:text-red-700 dark:text-red-400 px-3 py-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete Record
              </button>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={onClose} className="btn-secondary">
              Close
            </button>
            {isManager && isPending && (
              <>
                <button
                  type="button"
                  onClick={() => onReject?.(expense)}
                  className="btn-danger"
                >
                  <XCircle className="w-4 h-4" />
                  Reject
                </button>
                <button
                  type="button"
                  onClick={() => onApprove?.(expense)}
                  className="btn-success"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Approve
                </button>
              </>
            )}
          </div>
        </div>
      }
    >
      <div className="space-y-5">
        {/* Hero amount header */}
        <div className="rounded-2xl bg-gradient-to-br from-navy-950 to-royal-700 text-white p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-wider text-blue-200 font-semibold">
              Vendor Reimbursement Request
            </p>
            <h4 className="mt-1 text-xl font-bold truncate">{expense.vendor}</h4>
            <p className="mt-0.5 text-sm text-blue-100/90">{expense.title}</p>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-[11px] uppercase tracking-wider text-blue-200 font-semibold">
              Amount
            </p>
            <p className="mt-0.5 text-2xl sm:text-3xl font-extrabold tracking-tight">
              {formatINR(expense.amount)}
            </p>
            <div className="mt-1.5 inline-flex">
              <StatusBadge status={expense.status} size="md" />
            </div>
          </div>
        </div>

        {/* Rejection Alert if Rejected */}
        {expense.status === 'Rejected' && expense.rejectionReason && (
          <div className="rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-red-700 dark:text-red-300 flex items-center gap-1.5">
              <XCircle className="w-4 h-4" />
              Rejection Reason
            </p>
            <p className="mt-1.5 text-sm text-red-800 dark:text-red-200 leading-relaxed">
              {expense.rejectionReason}
            </p>
            {expense.reviewedBy && (
              <p className="mt-2 text-[11px] text-red-600/80 dark:text-red-300/80">
                Reviewed by {expense.reviewedBy} on {formatDateTime(expense.reviewedAt)}
              </p>
            )}
          </div>
        )}

        {/* Approval Info if Approved */}
        {expense.status === 'Approved' && expense.reviewedBy && (
          <div className="rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 p-3.5 flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <div className="text-xs text-emerald-800 dark:text-emerald-200">
              Approved by <strong>{expense.reviewedBy}</strong> on{' '}
              <strong>{formatDateTime(expense.reviewedAt)}</strong>. Included in reimbursement
              payout ledger.
            </div>
          </div>
        )}

        {/* Metadata grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 p-3.5 flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-navy-950 text-white text-xs font-bold flex items-center justify-center shrink-0">
              {getInitials(expense.employee)}
            </div>
            <div className="min-w-0">
              <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <User className="w-3 h-3" /> Employee
              </p>
              <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                {expense.employee}
              </p>
              {expense.employeeEmail && (
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate flex items-center gap-1">
                  <Mail className="w-3 h-3" /> {expense.employeeEmail}
                </p>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 p-3.5 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <Tag className="w-3.5 h-3.5" /> Category
              </span>
              <CategoryBadge category={expense.category} />
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5" /> Department
              </span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {expense.department}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" /> Expense Date
              </span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {formatDate(expense.date)}
              </span>
            </div>
          </div>
        </div>

        {/* Description */}
        {expense.description && (
          <div>
            <h5 className="label-text flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5" /> Additional Description
            </h5>
            <p className="text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3.5 border border-slate-200/70 dark:border-slate-800 leading-relaxed">
              {expense.description}
            </p>
          </div>
        )}

        {/* Receipt Preview */}
        <div>
          <h5 className="label-text">Attached Receipt</h5>
          <ReceiptPreview
            receiptName={expense.receiptName}
            receiptType={expense.receiptType}
            receiptSize={expense.receiptSize}
            receiptPreview={expense.receiptPreview}
            receiptNote={expense.receiptNote}
          />
        </div>

        {/* Simple Audit Timeline */}
        <div>
          <h5 className="label-text flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" /> Approval Timeline
          </h5>
          <div className="space-y-2 border-l-2 border-slate-200 dark:border-slate-700 ml-2 pl-4 py-1 text-xs">
            <div className="relative">
              <span className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-royal-600 ring-4 ring-white dark:ring-slate-900" />
              <p className="font-semibold text-slate-800 dark:text-slate-100">
                Submitted by {expense.employee}
              </p>
              <p className="text-slate-500 dark:text-slate-400">
                {formatDateTime(expense.createdAt)}
              </p>
            </div>
            <div className="relative pt-1">
              <span
                className={`absolute -left-[21px] top-2 w-2.5 h-2.5 rounded-full ring-4 ring-white dark:ring-slate-900 ${
                  expense.status === 'Approved'
                    ? 'bg-emerald-500'
                    : expense.status === 'Rejected'
                      ? 'bg-red-500'
                      : 'bg-amber-400'
                }`}
              />
              <p className="font-semibold text-slate-800 dark:text-slate-100">
                {expense.status === 'Pending'
                  ? 'Awaiting Manager Review'
                  : `${expense.status} by ${expense.reviewedBy || 'Manager'}`}
              </p>
              <p className="text-slate-500 dark:text-slate-400">
                {expense.status === 'Pending'
                  ? 'Currently in the Approval Queue'
                  : formatDateTime(expense.reviewedAt)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
