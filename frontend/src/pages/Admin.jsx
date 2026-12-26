import { useEffect, useState } from 'react';
import {
  Activity,
  Building2,
  Search,
  ShieldCheck,
  Users,
  UserCheck,
  WalletCards,
} from 'lucide-react';
import { api } from '../utils/api';
import { formatINR } from '../utils/formatters';

function MetricCard({ icon: Icon, label, value, accent }) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
            {label}
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-950 dark:text-white">{value}</p>
        </div>
        <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${accent}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}

export function Admin() {
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [activity, setActivity] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [overviewRes, usersRes, activityRes, expensesRes] = await Promise.all([
        api.admin.overview(),
        api.admin.users({ search, status, limit: 10 }),
        api.admin.activity(),
        api.admin.expenses({ limit: 10 }),
      ]);
      setOverview(overviewRes);
      setUsers(usersRes.users || []);
      setActivity(activityRes.logs || []);
      setExpenses(expensesRes.expenses || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [search, status]);

  const updateUser = async (id, payload) => {
    try {
      await api.admin.updateUser(id, payload);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const metrics = overview?.metrics;

  return (
    <main className="min-h-screen bg-[#F8FAFC] px-4 py-6 text-slate-900 dark:bg-[#0B1220] dark:text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1500px]">
        <header className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#A88B55]">
              <ShieldCheck className="h-4 w-4" />
              Secure administration
            </div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Admin Command Center</h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Live organization, reimbursement, and account controls
            </p>
          </div>
        </header>

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
            {error}
          </div>
        )}

        {loading && !overview ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="h-28 animate-pulse rounded-2xl bg-slate-200/70 dark:bg-slate-800" />
            ))}
          </div>
        ) : (
          <>
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <MetricCard icon={Users} label="Registered users" value={metrics?.totalUsers ?? 0} accent="bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300" />
              <MetricCard icon={UserCheck} label="Active users" value={metrics?.activeUsers ?? 0} accent="bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300" />
              <MetricCard icon={Building2} label="Transactions" value={metrics?.totalTransactions ?? 0} accent="bg-violet-100 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300" />
              <MetricCard icon={WalletCards} label="Outstanding" value={formatINR(metrics?.outstandingReimbursements || 0)} accent="bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300" />
            </section>

            <section className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(320px,.45fr)]">
              <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="font-bold">User management</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Search, review, activate, or change roles</p>
                  </div>
                  <div className="flex gap-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search users"
                        className="input-field w-44 pl-9"
                      />
                    </div>
                    <select value={status} onChange={(event) => setStatus(event.target.value)} className="input-field w-28">
                      <option value="">All status</option>
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-950/40 dark:text-slate-400">
                      <tr>
                        <th className="px-5 py-3">User</th>
                        <th className="px-5 py-3">Role</th>
                        <th className="px-5 py-3">Status</th>
                        <th className="px-5 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {users.map((user) => (
                        <tr key={user.id}>
                          <td className="px-5 py-3">
                            <p className="font-semibold">{user.name}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{user.email}</p>
                          </td>
                          <td className="px-5 py-3">
                            <select
                              value={user.role}
                              onChange={(event) => updateUser(user.id, { role: event.target.value })}
                              className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
                            >
                              <option>Employee</option>
                              <option>Manager</option>
                              <option>Admin</option>
                              <option>Super Admin</option>
                            </select>
                          </td>
                          <td className="px-5 py-3">
                            <span className={`rounded-full px-2 py-1 text-xs font-bold ${user.isActive ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300' : 'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300'}`}>
                              {user.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td className="px-5 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => updateUser(user.id, { isActive: !user.isActive })}
                              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                            >
                              {user.isActive ? 'Deactivate' : 'Activate'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-4 flex items-center gap-2">
                  <Activity className="h-4 w-4 text-[#C9A96E]" />
                  <h2 className="font-bold">Recent activity</h2>
                </div>
                <div className="space-y-4">
                  {activity.map((log) => (
                    <div key={log._id} className="border-l-2 border-slate-200 pl-3 dark:border-slate-700">
                      <p className="text-xs font-bold text-slate-700 dark:text-slate-200">{log.action.replaceAll('_', ' ')}</p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {log.actorName} · {new Date(log.createdAt).toLocaleString()}
                      </p>
                    </div>
                  ))}
                  {activity.length === 0 && <p className="text-sm text-slate-500">No activity recorded yet.</p>}
                </div>
              </div>
            </section>

            <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
                <h2 className="font-bold">Recent transactions</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-950/40 dark:text-slate-400">
                    <tr>
                      <th className="px-5 py-3">Transaction</th>
                      <th className="px-5 py-3">Submitter</th>
                      <th className="px-5 py-3">Amount</th>
                      <th className="px-5 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {expenses.map((expense) => (
                      <tr key={expense._id}>
                        <td className="px-5 py-3">
                          <p className="font-semibold">{expense.expenseCode}</p>
                          <p className="text-xs text-slate-500">{expense.vendor}</p>
                        </td>
                        <td className="px-5 py-3">{expense.employeeName}</td>
                        <td className="px-5 py-3 font-semibold">{formatINR(expense.amount)}</td>
                        <td className="px-5 py-3">{expense.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
