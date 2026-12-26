import { useMemo, useState } from 'react';
import {
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  Paperclip,
  Search,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { useExpenses } from '../context/ExpenseContext';
import { DEPARTMENTS, ROLES } from '../data/constants';
import { CategoryBadge, StatusBadge } from '../components/common/StatusBadge';
import { EmptyState } from '../components/common/EmptyState';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { RejectModal } from '../components/common/RejectModal';
import {
  daysWaiting,
  formatDate,
  formatFileSize,
  formatINR,
  getInitials,
} from '../utils/formatters';

export function ApprovalQueue() {
  const {
    expenses,
    role,
    switchRole,
    approveExpense,
    rejectExpense,
    setSelectedExpenseId,
    navigateTo,
  } = useExpenses();

  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('All');
  const [confirmApprove, setConfirmApprove] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);

  const isManager = role === ROLES.MANAGER;

  const pendingExpenses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return expenses
      .filter((e) => e.status === 'Pending')
      .filter((e) => (department === 'All' ? true : e.department === department))
      .filter((e) => {
        if (!q) return true;
        return (
          e.vendor?.toLowerCase().includes(q) ||
          e.employee?.toLowerCase().includes(q) ||
          e.id?.toLowerCase().includes(q) ||
          e.title?.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => (a.date || '').localeCompare(b.date || '')); // Oldest pending first for FIFO review
  }, [expenses, search, department]);

  const totalPendingValue = useMemo(
    () => pendingExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0),
    [pendingExpenses]
  );

  const oldestDays = useMemo(() => {
    if (pendingExpenses.length === 0) return 0;
    return Math.max(...pendingExpenses.map((e) => daysWaiting(e.date)));
  }, [pendingExpenses]);

  const allPendingCount = useMemo(
    () => expenses.filter((e) => e.status === 'Pending').length,
    [expenses]
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-navy-950 dark:text-white tracking-tight">
            Manager Approval Queue
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Review receipts, verify policy compliance, and approve or reject pending vendor
            reimbursements.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigateTo('expenses')}
          className="btn-secondary self-start sm:self-auto"
        >
          View Full Expense Ledger
        </button>
      </div>

      {/* Role Guard Banner if Employee Mode */}
      {!isManager && (
        <div className="rounded-2xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-bold text-amber-900 dark:text-amber-200">
                Read-only Employee View
              </p>
              <p className="text-xs text-amber-800/90 dark:text-amber-300 mt-0.5">
                You are currently viewing as an Employee. Switch to Manager mode to approve or
                reject pending requests.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => switchRole(ROLES.MANAGER)}
            className="btn-navy text-xs px-3.5 py-2"
          >
            <Briefcase className="w-3.5 h-3.5" />
            Switch to Manager Mode
          </button>
        </div>
      )}

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card p-4 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-300">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Pending Requests
            </p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{allPendingCount}</p>
          </div>
        </div>

        <div className="card p-4 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-amber-50 text-royal-600 dark:bg-amber-950/60 dark:text-amber-300">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Queue Value (Filtered)
            </p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">
              {formatINR(totalPendingValue)}
            </p>
          </div>
        </div>

        <div className="card p-4 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Oldest Waiting
            </p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">
              {pendingExpenses.length ? `${oldestDays} day${oldestDays === 1 ? '' : 's'}` : '—'}
            </p>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search pending queue by employee, vendor, or expense ID..."
            className="input-field pl-10"
          />
        </div>
        <select
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          className="input-field sm:w-52"
          aria-label="Filter queue by department"
        >
          <option value="All">All Departments</option>
          {DEPARTMENTS.map((dept) => (
            <option key={dept} value={dept}>
              {dept}
            </option>
          ))}
        </select>
      </div>

      {/* Queue List */}
      {pendingExpenses.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={CheckCircle2}
            title="All caught up — no pending approvals!"
            description={
              allPendingCount === 0
                ? 'Every vendor expense request has been reviewed. New submissions will appear here automatically.'
                : 'No pending requests match your current search or department filter.'
            }
            action={
              allPendingCount > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setDepartment('All');
                  }}
                  className="btn-secondary"
                >
                  Clear Filters
                </button>
              ) : (
                <button type="button" onClick={() => navigateTo('dashboard')} className="btn-primary">
                  Return to Dashboard
                </button>
              )
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {pendingExpenses.map((exp) => {
            const waiting = daysWaiting(exp.date);
            return (
              <article
                key={exp.id}
                className="card card-hover flex flex-col overflow-hidden"
              >
                {/* Card Header */}
                <div className="p-5 pb-4 flex items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#F5B700] to-[#C87600] text-white font-bold text-sm flex items-center justify-center shrink-0 shadow-sm">
                      {getInitials(exp.employee)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[11px] font-bold text-royal-600 dark:text-blue-400">
                          {exp.id}
                        </span>
                        <StatusBadge status={exp.status} />
                      </div>
                      <h3 className="mt-1 text-base font-bold text-slate-900 dark:text-white truncate">
                        {exp.vendor}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        Submitted by <strong className="text-slate-700 dark:text-slate-200">{exp.employee}</strong>
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-xl font-extrabold text-navy-950 dark:text-white tracking-tight">
                      {formatINR(exp.amount)}
                    </p>
                    <p className="text-[11px] text-amber-600 dark:text-amber-400 font-medium mt-0.5">
                      {waiting === 0 ? 'Today' : `${waiting}d waiting`}
                    </p>
                  </div>
                </div>

                {/* Card Details */}
                <div className="p-5 space-y-3 flex-1">
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {exp.title}
                  </p>

                  {exp.description && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                      {exp.description}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <CategoryBadge category={exp.category} />
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-semibold">
                      <Building2 className="w-3 h-3" /> {exp.department}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[11px]">
                      <Calendar className="w-3 h-3" /> {formatDate(exp.date)}
                    </span>
                  </div>

                  {/* Receipt Box */}
                  <button
                    type="button"
                    onClick={() => setSelectedExpenseId(exp.id)}
                    className="w-full text-left rounded-xl border border-slate-200/80 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/50 hover:border-royal-500 p-3 flex items-center justify-between gap-3 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Paperclip className="w-4 h-4 text-royal-600 dark:text-blue-400 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                          {exp.receiptName || 'No receipt file attached'}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {exp.receiptNote || (exp.receiptSize ? formatFileSize(exp.receiptSize) : 'Click to inspect details')}
                        </p>
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold text-royal-600 dark:text-blue-400 inline-flex items-center gap-1 shrink-0">
                      <Eye className="w-3.5 h-3.5" /> Inspect
                    </span>
                  </button>
                </div>

                {/* Action Footer */}
                <div className="px-5 py-3.5 bg-slate-50 dark:bg-slate-900/80 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    disabled={!isManager}
                    onClick={() => setRejectTarget(exp)}
                    className="btn-danger flex-1 sm:flex-none text-xs px-4 py-2"
                    title={isManager ? 'Reject request with reason' : 'Switch to Manager mode to reject'}
                  >
                    <XCircle className="w-4 h-4" />
                    Reject
                  </button>
                  <button
                    type="button"
                    disabled={!isManager}
                    onClick={() => setConfirmApprove(exp)}
                    className="btn-success flex-1 sm:flex-none text-xs px-4 py-2"
                    title={isManager ? 'Approve reimbursement' : 'Switch to Manager mode to approve'}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Approve
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Confirmation Modal for Approval */}
      <ConfirmModal
        isOpen={Boolean(confirmApprove)}
        onClose={() => setConfirmApprove(null)}
        onConfirm={() => {
          if (confirmApprove) approveExpense(confirmApprove.id);
        }}
        variant="success"
        title="Confirm Expense Approval"
        confirmLabel="Approve Request"
        message={
          confirmApprove ? (
            <>
              You are approving <strong>{confirmApprove.id}</strong> for{' '}
              <strong>{confirmApprove.vendor}</strong> ({formatINR(confirmApprove.amount)}) submitted
              by <strong>{confirmApprove.employee}</strong>. Dashboard totals and monthly analytics
              will update immediately.
            </>
          ) : null
        }
      />

      {/* Rejection Modal */}
      <RejectModal
        isOpen={Boolean(rejectTarget)}
        expense={rejectTarget}
        onClose={() => setRejectTarget(null)}
        onSubmit={(id, reason) => rejectExpense(id, reason)}
      />
    </div>
  );
}
