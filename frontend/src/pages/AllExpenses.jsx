import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  FilePlus2,
  FilterX,
  Paperclip,
  Search,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useExpenses } from '../context/ExpenseContext';
import { CATEGORIES, DEPARTMENTS, ROLES, STATUSES } from '../data/constants';
import { CategoryBadge, StatusBadge } from '../components/common/StatusBadge';
import { EmptyState } from '../components/common/EmptyState';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { RejectModal } from '../components/common/RejectModal';
import { exportExpensesToCSV, formatDate, formatINR, getInitials } from '../utils/formatters';

export function AllExpenses() {
  const {
    visibleExpenses: expenses,
    role,
    settings,
    globalSearch,
    setGlobalSearch,
    expenseFilterPreset,
    setExpenseFilterPreset,
    setSelectedExpenseId,
    approveExpense,
    rejectExpense,
    deleteExpense,
    navigateTo,
    addToast,
  } = useExpenses();

  const [search, setSearch] = useState(globalSearch || '');
  const [category, setCategory] = useState('All');
  const [department, setDepartment] = useState('All');
  const [status, setStatus] = useState('All');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sortBy, setSortBy] = useState('date_desc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);

  const [confirmApprove, setConfirmApprove] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  // Sync cross-page filter presets (e.g. clicking Department card or StatCard)
  useEffect(() => {
    if (!expenseFilterPreset) return;
    if (expenseFilterPreset.search !== undefined) setSearch(expenseFilterPreset.search);
    if (expenseFilterPreset.category) setCategory(expenseFilterPreset.category);
    if (expenseFilterPreset.department) setDepartment(expenseFilterPreset.department);
    if (expenseFilterPreset.status) setStatus(expenseFilterPreset.status);
    setPage(1);
    setExpenseFilterPreset(null);
  }, [expenseFilterPreset, setExpenseFilterPreset]);

  // Keep topbar search synced
  useEffect(() => {
    if (globalSearch !== search) {
      setSearch(globalSearch);
      setPage(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [globalSearch]);

  const handleSearchChange = (val) => {
    setSearch(val);
    setGlobalSearch(val);
    setPage(1);
  };

  const hasFilters =
    Boolean(search.trim()) ||
    category !== 'All' ||
    department !== 'All' ||
    status !== 'All' ||
    Boolean(dateFrom) ||
    Boolean(dateTo);

  const clearFilters = () => {
    setSearch('');
    setGlobalSearch('');
    setCategory('All');
    setDepartment('All');
    setStatus('All');
    setDateFrom('');
    setDateTo('');
    setPage(1);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = expenses.filter((exp) => {
      if (q) {
        const matchVendor = exp.vendor?.toLowerCase().includes(q);
        const matchId = exp.id?.toLowerCase().includes(q);
        const matchTitle = exp.title?.toLowerCase().includes(q);
        const matchEmployee = exp.employee?.toLowerCase().includes(q);
        if (!matchVendor && !matchId && !matchTitle && !matchEmployee) return false;
      }
      if (category !== 'All' && exp.category !== category) return false;
      if (department !== 'All' && exp.department !== department) return false;
      if (status !== 'All' && exp.status !== status) return false;
      if (dateFrom && exp.date < dateFrom) return false;
      if (dateTo && exp.date > dateTo) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'date_asc') return (a.date || '').localeCompare(b.date || '');
      if (sortBy === 'amount_desc') return Number(b.amount) - Number(a.amount);
      if (sortBy === 'amount_asc') return Number(a.amount) - Number(b.amount);
      if (sortBy === 'vendor_asc') return (a.vendor || '').localeCompare(b.vendor || '');
      return (b.date || '').localeCompare(a.date || '') || (b.createdAt || '').localeCompare(a.createdAt || '');
    });
  }, [expenses, search, category, department, status, dateFrom, dateTo, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const pageRows = filtered.slice(startIdx, startIdx + pageSize);

  const filteredTotal = useMemo(
    () => filtered.reduce((sum, e) => sum + Number(e.amount || 0), 0),
    [filtered]
  );

  const rowPad = settings.tableDensity === 'compact' ? 'py-2.5' : 'py-3.5';
  const isManager = role === ROLES.MANAGER;

  const handleExport = () => {
    if (filtered.length === 0) {
      addToast({
        type: 'warning',
        title: 'Nothing to Export',
        message: 'Adjust your filters so at least one expense matches.',
      });
      return;
    }
    const stamp = new Date().toISOString().slice(0, 10);
    exportExpensesToCSV(filtered, `vendor-expenses-${stamp}.csv`);
    addToast({
      type: 'success',
      title: 'CSV Downloaded',
      message: `Exported ${filtered.length} expense records.`,
    });
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-navy-950 dark:text-white tracking-tight">
            {role === ROLES.MANAGER ? 'All Expenses' : 'My Expenses'}
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Showing <strong className="text-slate-800 dark:text-white">{filtered.length}</strong> of{' '}
            {expenses.length} records totaling{' '}
            <strong className="text-navy-950 dark:text-blue-300">{formatINR(filteredTotal)}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={handleExport} className="btn-secondary">
            <Download className="w-4 h-4" />
            Export CSV
          </button>
          <button type="button" onClick={() => navigateTo('submit')} className="btn-primary">
            <FilePlus2 className="w-4 h-4" />
            Submit Expense
          </button>
        </div>
      </div>

      {/* Filters Card */}
      <div className="card p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          {/* Search */}
          <div className="sm:col-span-2 lg:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search by vendor, title, ID, or employee..."
              className="input-field pl-10"
            />
          </div>

          {/* Category */}
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="input-field"
            aria-label="Filter by category"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          {/* Department */}
          <select
            value={department}
            onChange={(e) => {
              setDepartment(e.target.value);
              setPage(1);
            }}
            className="input-field"
            aria-label="Filter by department"
          >
            <option value="All">All Departments</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          {/* Status */}
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="input-field"
            aria-label="Filter by status"
          >
            <option value="All">All Statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          {/* Sort */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="input-field"
            aria-label="Sort expenses"
          >
            <option value="date_desc">Newest First</option>
            <option value="date_asc">Oldest First</option>
            <option value="amount_desc">Amount: High to Low</option>
            <option value="amount_asc">Amount: Low to High</option>
            <option value="vendor_asc">Vendor: A to Z</option>
          </select>
        </div>

        {/* Date Range + Clear */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-slate-500 dark:text-slate-400">Date Range:</span>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => {
                setDateFrom(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs text-slate-700 dark:text-slate-200"
              aria-label="From date"
            />
            <span className="text-slate-400">to</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => {
                setDateTo(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs text-slate-700 dark:text-slate-200"
              aria-label="To date"
            />
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:text-red-700 dark:text-red-400 px-2.5 py-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
            >
              <FilterX className="w-3.5 h-3.5" />
              Clear All Filters
            </button>
          )}
        </div>
      </div>

      {/* Data Table */}
      <div className="card overflow-hidden">
        {pageRows.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No matching expenses found"
            description="Try adjusting your vendor search query, date range, or status filters to see more results."
            action={
              hasFilters ? (
                <button type="button" onClick={clearFilters} className="btn-secondary">
                  <FilterX className="w-4 h-4" />
                  Reset Filters
                </button>
              ) : (
                <button type="button" onClick={() => navigateTo('submit')} className="btn-primary">
                  <FilePlus2 className="w-4 h-4" />
                  Submit First Expense
                </button>
              )
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[920px]">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/70 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200/80 dark:border-slate-800">
                    <th className="px-5 py-3.5">Expense ID</th>
                    <th className="px-4 py-3.5">Vendor</th>
                    <th className="px-4 py-3.5">Category</th>
                    <th className="px-4 py-3.5">Department</th>
                    <th className="px-4 py-3.5">Employee</th>
                    <th className="px-4 py-3.5 text-right">Amount</th>
                    <th className="px-4 py-3.5">Date</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {pageRows.map((exp) => (
                    <tr
                      key={exp.id}
                      onClick={() => setSelectedExpenseId(exp.id)}
                      className="hover:bg-amber-50/50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                    >
                      <td className={`px-5 ${rowPad} whitespace-nowrap`}>
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-xs font-bold text-navy-950 dark:text-blue-300">
                            {exp.id}
                          </span>
                          {exp.receiptName && (
                            <Paperclip
                              className="w-3.5 h-3.5 text-slate-400"
                              title={`Receipt: ${exp.receiptName}`}
                            />
                          )}
                        </div>
                      </td>
                      <td className={`px-4 ${rowPad}`}>
                        <p className="font-semibold text-slate-900 dark:text-white leading-snug max-w-[210px] truncate">
                          {exp.vendor}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 max-w-[210px] truncate">
                          {exp.title}
                        </p>
                      </td>
                      <td className={`px-4 ${rowPad}`}>
                        <CategoryBadge category={exp.category} />
                      </td>
                      <td className={`px-4 ${rowPad} text-xs font-semibold text-slate-700 dark:text-slate-300 whitespace-nowrap`}>
                        {exp.department}
                      </td>
                      <td className={`px-4 ${rowPad}`}>
                        <div className="flex items-center gap-2">
                          <span className="w-7 h-7 rounded-full bg-gradient-to-br from-[#F5B700] to-[#C87600] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                            {getInitials(exp.employee)}
                          </span>
                          <span className="text-xs font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
                            {exp.employee}
                          </span>
                        </div>
                      </td>
                      <td className={`px-4 ${rowPad} text-right font-bold text-slate-900 dark:text-white whitespace-nowrap`}>
                        {formatINR(exp.amount)}
                      </td>
                      <td className={`px-4 ${rowPad} text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap`}>
                        {formatDate(exp.date)}
                      </td>
                      <td className={`px-4 ${rowPad}`}>
                        <StatusBadge status={exp.status} />
                      </td>
                      <td
                        className={`px-5 ${rowPad} text-right whitespace-nowrap`}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setSelectedExpenseId(exp.id)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-royal-600 hover:bg-blue-50 dark:hover:bg-blue-950/50 transition-colors"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {isManager && exp.status === 'Pending' && (
                            <>
                              <button
                                type="button"
                                onClick={() => setConfirmApprove(exp)}
                                className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 transition-colors"
                                title="Quick Approve"
                              >
                                <CheckCircle2 className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setRejectTarget(exp)}
                                className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors"
                                title="Reject"
                              >
                                <XCircle className="w-4 h-4" />
                              </button>
                            </>
                          )}

                          <button
                            type="button"
                            onClick={() => setConfirmDelete(exp)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors"
                            title="Delete Expense"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Bar */}
            <div className="px-5 py-3.5 border-t border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400">
                <span>
                  Showing <strong className="text-slate-800 dark:text-white">{startIdx + 1}</strong>–
                  <strong className="text-slate-800 dark:text-white">
                    {Math.min(startIdx + pageSize, filtered.length)}
                  </strong>{' '}
                  of <strong className="text-slate-800 dark:text-white">{filtered.length}</strong>
                </span>
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setPage(1);
                  }}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-1 text-xs"
                  aria-label="Rows per page"
                >
                  <option value={5}>5 / page</option>
                  <option value={8}>8 / page</option>
                  <option value={12}>12 / page</option>
                  <option value={20}>20 / page</option>
                </select>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Prev
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter((num) => num === 1 || num === totalPages || Math.abs(num - safePage) <= 1)
                  .map((num, idx, arr) => {
                    const prev = arr[idx - 1];
                    return (
                      <span key={num} className="inline-flex items-center gap-1.5">
                        {prev && num - prev > 1 && <span className="text-slate-400 px-1">…</span>}
                        <button
                          type="button"
                          onClick={() => setPage(num)}
                          className={`min-w-[30px] h-7 rounded-lg text-xs font-semibold transition-colors ${
                            num === safePage
                              ? 'bg-gradient-to-r from-[#F5B700] to-[#C87600] text-white shadow-sm'
                              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                          }`}
                        >
                          {num}
                        </button>
                      </span>
                    );
                  })}

                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Next <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Modals */}
      <ConfirmModal
        isOpen={Boolean(confirmApprove)}
        onClose={() => setConfirmApprove(null)}
        onConfirm={() => confirmApprove && approveExpense(confirmApprove.id)}
        variant="success"
        title="Approve Reimbursement?"
        confirmLabel="Yes, Approve"
        message={
          confirmApprove ? (
            <>
              Confirm approval of <strong>{confirmApprove.id}</strong> ({confirmApprove.vendor}) for{' '}
              <strong>{formatINR(confirmApprove.amount)}</strong>.
            </>
          ) : null
        }
      />

      <RejectModal
        isOpen={Boolean(rejectTarget)}
        expense={rejectTarget}
        onClose={() => setRejectTarget(null)}
        onSubmit={(id, reason) => rejectExpense(id, reason)}
      />

      <ConfirmModal
        isOpen={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        onConfirm={() => confirmDelete && deleteExpense(confirmDelete.id)}
        variant="danger"
        title="Delete Expense Record?"
        confirmLabel="Delete Permanently"
        message={
          confirmDelete ? (
            <>
              Remove <strong>{confirmDelete.id}</strong> ({confirmDelete.vendor}) permanently?
            </>
          ) : null
        }
      />
    </div>
  );
}
