import { useState } from 'react';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { ToastContainer } from '../common/ToastContainer';
import { ExpenseDetailModal } from '../common/ExpenseDetailModal';
import { ConfirmModal } from '../common/ConfirmModal';
import { RejectModal } from '../common/RejectModal';
import { useExpenses } from '../../context/ExpenseContext';
import { formatINR } from '../../utils/formatters';

export function AppShell({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const {
    selectedExpense,
    setSelectedExpenseId,
    role,
    approveExpense,
    rejectExpense,
    deleteExpense,
  } = useExpenses();

  const [confirmApprove, setConfirmApprove] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  return (
    <div className="min-h-screen bg-[#FAF7F2] dark:bg-slate-950 flex">
      <Sidebar isMobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        <TopBar onOpenMobile={() => setMobileOpen(true)} />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>

        <footer className="px-4 sm:px-6 lg:px-8 py-4 border-t border-[#E6E0D4] dark:border-slate-800/80 text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center justify-between gap-2">
          <span>Vendor Expense &amp; Reimbursement Tracker • Enterprise Finance Console</span>
          <span className="inline-flex items-center gap-2 font-medium text-slate-600 dark:text-slate-300">
            <img
              src="/Qwerty%20Nova.jpeg"
              alt="Qwerty Nova"
              className="w-4 h-4 rounded object-cover"
            />
            Qwerty Nova
          </span>
        </footer>
      </div>

      {/* Global Expense Detail Modal */}
      <ExpenseDetailModal
        expense={selectedExpense}
        role={role}
        onClose={() => setSelectedExpenseId(null)}
        onApprove={(exp) => setConfirmApprove(exp)}
        onReject={(exp) => setRejectTarget(exp)}
        onDelete={(exp) => setConfirmDelete(exp)}
      />

      {/* Global Approve Confirmation */}
      <ConfirmModal
        isOpen={Boolean(confirmApprove)}
        onClose={() => setConfirmApprove(null)}
        onConfirm={() => {
          if (confirmApprove) {
            approveExpense(confirmApprove.id);
            setSelectedExpenseId(null);
          }
        }}
        variant="success"
        title="Approve Reimbursement?"
        confirmLabel="Yes, Approve Expense"
        message={
          confirmApprove ? (
            <>
              Approve <strong>{confirmApprove.id}</strong> for{' '}
              <strong>{confirmApprove.vendor}</strong> amounting to{' '}
              <strong>{formatINR(confirmApprove.amount)}</strong> submitted by{' '}
              <strong>{confirmApprove.employee}</strong>?
            </>
          ) : null
        }
      />

      {/* Global Reject Modal */}
      <RejectModal
        isOpen={Boolean(rejectTarget)}
        expense={rejectTarget}
        onClose={() => setRejectTarget(null)}
        onSubmit={(id, reason) => {
          rejectExpense(id, reason);
          setSelectedExpenseId(null);
        }}
      />

      {/* Global Delete Confirmation */}
      <ConfirmModal
        isOpen={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        onConfirm={() => {
          if (confirmDelete) deleteExpense(confirmDelete.id);
        }}
        variant="danger"
        title="Delete Expense Record?"
        confirmLabel="Delete Permanently"
        message={
          confirmDelete ? (
            <>
              Are you sure you want to permanently remove{' '}
              <strong>{confirmDelete.id}</strong> ({confirmDelete.vendor}) from LocalStorage? This
              action cannot be undone.
            </>
          ) : null
        }
      />

      <ToastContainer />
    </div>
  );
}
