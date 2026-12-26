import { useEffect, useMemo, useState } from 'react';
import { Briefcase, Eye, ReceiptText, Search, UserCircle2 } from 'lucide-react';
import { api } from '../utils/api';
import { useExpenses } from '../context/ExpenseContext';
import { CategoryBadge, StatusBadge } from '../components/common/StatusBadge';
import { formatDate, formatINR } from '../utils/formatters';

export function AdminTransactions() {
  const { setSelectedExpenseId } = useExpenses();
  const [transactions, setTransactions] = useState([]);
  const [roleTab, setRoleTab] = useState('Employee');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    api.admin
      .expenses({ limit: 100 })
      .then((res) => {
        if (active) setTransactions(res.expenses || []);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load transactions');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const counts = useMemo(() => {
    const emp = transactions.filter((t) => (t.submittedByRole || 'Employee') === 'Employee');
    const mgr = transactions.filter((t) => t.submittedByRole === 'Manager');
    return {
      employeeCount: emp.length,
      employeeTotal: emp.reduce((s, t) => s + Number(t.amount || 0), 0),
      managerCount: mgr.length,
      managerTotal: mgr.reduce((s, t) => s + Number(t.amount || 0), 0),
    };
  }, [transactions]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions.filter((t) => {
      const submitterRole = t.submittedByRole || 'Employee';
      if (submitterRole !== roleTab) return false;
      if (statusFilter !== 'All' && t.status !== statusFilter) return false;
      if (!q) return true;
      return (
        t.expenseCode?.toLowerCase().includes(q) ||
        t.vendor?.toLowerCase().includes(q) ||
        t.title?.toLowerCase().includes(q) ||
        t.employeeName?.toLowerCase().includes(q) ||
        t.department?.toLowerCase().includes(q)
      );
    });
  }, [transactions, roleTab, statusFilter, search]);

  const filteredTotal = useMemo(
    () => filtered.reduce((s, t) => s + Number(t.amount || 0), 0),
    [filtered]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-navy-950 dark:text-white tracking-tight">
            Transactions
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Showing <strong className="text-slate-800 dark:text-white">{filtered.length}</strong>{' '}
            {roleTab.toLowerCase()} transactions totaling{' '}
            <strong className="text-navy-950 dark:text-white">{formatINR(filteredTotal)}</strong>
          </p>
        </div>

        {/* Employee vs Manager Bifurcation Tabs */}
        <div className="inline-flex p-1 rounded-xl bg-[#F3EFE6] dark:bg-slate-800 border border-[#E6E0D4] dark:border-slate-700 self-start">
          <button
            type="button"
            onClick={() => setRoleTab('Employee')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              roleTab === 'Employee'
                ? 'bg-royal-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <UserCircle2 className="w-3.5 h-3.5" />
            Employee ({counts.employeeCount})
          </button>
          <button
            type="button"
            onClick={() => setRoleTab('Manager')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              roleTab === 'Manager'
                ? 'bg-royal-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            Manager ({counts.managerCount})
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-4 sm:p-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${roleTab.toLowerCase()} transactions by ID, vendor, name, or department...`}
              className="input-field pl-10"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field"
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 dark:bg-red-950/40 dark:border-red-800 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E6E0D4] dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ReceiptText className="w-4 h-4 text-royal-600" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {roleTab} Transactions
            </h3>
          </div>
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Total: {formatINR(roleTab === 'Employee' ? counts.employeeTotal : counts.managerTotal)}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FAF7F2] dark:bg-slate-800/60 border-b border-[#E6E0D4] dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="px-5 py-3.5">Expense ID</th>
                <th className="px-5 py-3.5">Vendor</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Department</th>
                <th className="px-5 py-3.5">{roleTab}</th>
                <th className="px-5 py-3.5">Amount</th>
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">View</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE9DC] dark:divide-slate-800 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={9} className="px-5 py-10 text-center text-slate-500">
                    Loading transactions...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-5 py-10 text-center text-slate-500">
                    No {roleTab.toLowerCase()} transactions found.
                  </td>
                </tr>
              ) : (
                filtered.map((tx) => (
                  <tr
                    key={tx._id || tx.expenseCode}
                    onClick={() => setSelectedExpenseId(tx.expenseCode)}
                    className="hover:bg-[#FAF7F2]/70 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
                  >
                    <td className="px-5 py-3.5 font-mono text-xs font-bold text-navy-950 dark:text-slate-200 whitespace-nowrap">
                      {tx.expenseCode}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900 dark:text-white">{tx.vendor}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[200px]">
                        {tx.title}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <CategoryBadge category={tx.category} />
                    </td>
                    <td className="px-5 py-3.5 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {tx.department}
                    </td>
                    <td className="px-5 py-3.5 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {tx.employeeName}
                    </td>
                    <td className="px-5 py-3.5 font-bold text-slate-900 dark:text-white whitespace-nowrap">
                      {formatINR(tx.amount)}
                    </td>
                    <td className="px-5 py-3.5 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {formatDate(tx.date)}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <StatusBadge status={tx.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedExpenseId(tx.expenseCode);
                        }}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-royal-600 hover:bg-rose-50 dark:hover:bg-slate-800 transition-colors"
                        title="View expense details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
