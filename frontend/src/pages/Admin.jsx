import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Activity,
  ArrowUpRight,
  CircleDollarSign,
  Search,
  ShieldCheck,
  UserCheck,
  Users,
  WalletCards,
} from 'lucide-react';
import { api } from '../utils/api';
import { formatINR } from '../utils/formatters';

function MetricCard({ icon: Icon, label, value, change, tone }) {
  const tones = {
    gold: 'border-cyan-400/20 bg-cyan-400/10 text-cyan-300',
    emerald: 'border-emerald-400/20 bg-emerald-400/10 text-emerald-300',
    blue: 'border-blue-400/20 bg-blue-400/10 text-blue-300',
    violet: 'border-violet-400/20 bg-violet-400/10 text-violet-300',
  };
  return (
    <div className="group rounded-2xl border border-white/[0.07] bg-[#151F32] p-5 transition hover:-translate-y-0.5 hover:border-indigo-400/20">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">{label}</p>
          <p className="mt-3 text-2xl font-bold tracking-tight text-white">{value}</p>
        </div>
        <div className={`flex h-11 w-11 items-center justify-center rounded-xl border ${tones[tone]}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      {change && (
        <p className="mt-4 flex items-center gap-1 text-xs text-slate-400">
          <ArrowUpRight className="h-3.5 w-3.5 text-emerald-300" />
          {change}
        </p>
      )}
    </div>
  );
}

const panelClass = 'overflow-hidden rounded-2xl border border-white/[0.07] bg-[#151F32]';

export function Admin() {
  const location = useLocation();
  const section = location.pathname.split('/')[2] || 'overview';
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
        api.admin.users({ search, status, limit: section === 'users' ? 100 : 10 }),
        api.admin.activity(),
        api.admin.expenses({ limit: section === 'transactions' ? 100 : 10 }),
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
  }, [search, status, section]);

  const updateUser = async (id, payload) => {
    try {
      await api.admin.updateUser(id, payload);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const metrics = overview?.metrics;
  const title = {
    overview: 'Command center',
    users: 'User management',
    transactions: 'Transaction management',
    activity: 'Activity and audit log',
    settings: 'Administrative settings',
  }[section];

  return (
    <div>
      <header className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-indigo-300">
            <ShieldCheck className="h-4 w-4" />
            Secure workspace
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">{title}</h1>
          <p className="mt-1 text-sm text-slate-400">Organization performance and operational controls</p>
        </div>
      </header>

      {error && (
        <div className="mb-5 rounded-xl border border-red-400/20 bg-red-400/[0.08] px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {loading && !overview ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => <div key={item} className="h-32 animate-pulse rounded-2xl bg-white/[0.05]" />)}
        </div>
      ) : (
        <>
          {(section === 'overview' || section === 'transactions') && (
            <section className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <MetricCard icon={Users} label="Registered users" value={metrics?.totalUsers ?? 0} change="Live directory count" tone="blue" />
              <MetricCard icon={UserCheck} label="Active users" value={metrics?.activeUsers ?? 0} change={`${metrics?.totalUsers ? Math.round((metrics.activeUsers / metrics.totalUsers) * 100) : 0}% account availability`} tone="emerald" />
              <MetricCard icon={CircleDollarSign} label="Transactions" value={metrics?.totalTransactions ?? 0} change="Real recorded expenses" tone="violet" />
              <MetricCard icon={WalletCards} label="Outstanding" value={formatINR(metrics?.outstandingReimbursements || 0)} change="Awaiting reimbursement decision" tone="gold" />
            </section>
          )}

          {(section === 'overview' || section === 'users') && (
            <section className={`${panelClass} mb-6`}>
              <div className="flex flex-col gap-3 border-b border-white/[0.07] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-bold text-white">User directory</h2>
                  <p className="mt-0.5 text-xs text-slate-500">Account roles and access status</p>
                </div>
                <div className="flex gap-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                    <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search directory" className="h-10 w-44 rounded-xl border border-white/[0.08] bg-[#111827] pl-9 pr-3 text-xs text-white outline-none placeholder:text-slate-600 focus:border-indigo-400/50" />
                  </div>
                  <select value={status} onChange={(event) => setStatus(event.target.value)} className="h-10 rounded-xl border border-white/[0.08] bg-[#111827] px-3 text-xs text-slate-300 outline-none">
                    <option value="">All status</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-black/10 text-[10px] uppercase tracking-[0.12em] text-slate-500">
                    <tr><th className="px-5 py-3">Member</th><th className="px-5 py-3">Department</th><th className="px-5 py-3">Role</th><th className="px-5 py-3">Status</th><th className="px-5 py-3 text-right">Control</th></tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {users.map((user) => (
                      <tr key={user.id} className="transition hover:bg-white/[0.025]">
                        <td className="px-5 py-4"><p className="font-semibold text-white">{user.name}</p><p className="mt-0.5 text-xs text-slate-500">{user.email}</p></td>
                        <td className="px-5 py-4 text-xs text-slate-400">{user.department || 'Unassigned'}</td>
                        <td className="px-5 py-4">
                          <select value={user.role} onChange={(event) => updateUser(user.id, { role: event.target.value })} className="rounded-lg border border-white/[0.08] bg-[#111827] px-2 py-1.5 text-xs text-slate-300">
                            <option>Employee</option><option>Manager</option><option>Admin</option><option>Super Admin</option>
                          </select>
                        </td>
                        <td className="px-5 py-4"><span className={`rounded-full border px-2 py-1 text-[10px] font-bold ${user.isActive ? 'border-emerald-400/20 bg-emerald-400/10 text-emerald-300' : 'border-red-400/20 bg-red-400/10 text-red-300'}`}>{user.isActive ? 'ACTIVE' : 'INACTIVE'}</span></td>
                        <td className="px-5 py-4 text-right">
                          <button type="button" onClick={() => updateUser(user.id, { isActive: !user.isActive })} className="rounded-lg border border-white/[0.08] px-3 py-1.5 text-xs font-semibold text-slate-300 hover:border-indigo-400/40 hover:text-indigo-300">
                            {user.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {(section === 'overview' || section === 'transactions') && (
            <section className={`${panelClass} mb-6`}>
              <div className="border-b border-white/[0.07] px-5 py-4">
                <h2 className="font-bold text-white">Recent transactions</h2>
                <p className="mt-0.5 text-xs text-slate-500">Latest submitted financial records</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-black/10 text-[10px] uppercase tracking-[0.12em] text-slate-500"><tr><th className="px-5 py-3">Reference</th><th className="px-5 py-3">Submitter</th><th className="px-5 py-3">Amount</th><th className="px-5 py-3">Status</th></tr></thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {expenses.map((expense) => (
                      <tr key={expense._id} className="hover:bg-white/[0.025]">
                        <td className="px-5 py-4"><p className="font-semibold text-white">{expense.expenseCode}</p><p className="mt-0.5 text-xs text-slate-500">{expense.vendor}</p></td>
                        <td className="px-5 py-4 text-xs text-slate-300">{expense.employeeName}</td>
                        <td className="px-5 py-4 font-bold text-white">{formatINR(expense.amount)}</td>
                        <td className="px-5 py-4"><span className="rounded-full border border-white/[0.08] px-2 py-1 text-[10px] font-bold text-slate-300">{expense.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {(section === 'overview' || section === 'activity') && (
            <section className={`${panelClass} p-5`}>
              <div className="mb-5 flex items-center gap-2">
                <Activity className="h-4 w-4 text-indigo-300" />
                <h2 className="font-bold text-white">Activity trail</h2>
              </div>
              <div className="grid gap-3 lg:grid-cols-2">
                {activity.map((log) => (
                  <div key={log._id} className="rounded-xl border border-white/[0.06] bg-black/[0.08] p-4">
                    <p className="text-xs font-bold text-slate-200">{log.action.replaceAll('_', ' ')}</p>
                    <p className="mt-1 text-xs text-slate-500">{log.actorName} · {new Date(log.createdAt).toLocaleString()}</p>
                  </div>
                ))}
                {activity.length === 0 && <p className="text-sm text-slate-500">No activity recorded yet.</p>}
              </div>
            </section>
          )}

          {section === 'settings' && (
            <section className={`${panelClass} p-6`}>
              <h2 className="font-bold text-white">Administration settings</h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">
                Application configuration, permissions, security preferences, and notification rules should be configured from secure environment and database-backed controls.
              </p>
            </section>
          )}
        </>
      )}
    </div>
  );
}
