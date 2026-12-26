import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  CircleDollarSign,
  Search,
  ShieldCheck,
  UserCheck,
  Users,
  WalletCards,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api } from '../utils/api';
import { formatINR } from '../utils/formatters';

function StatCard({ icon: Icon, label, value, change, tone }) {
  const tones = {
    blue: ['bg-blue-500/10', 'text-blue-300', 'border-blue-400/10'],
    cyan: ['bg-cyan-500/10', 'text-cyan-300', 'border-cyan-400/10'],
    green: ['bg-emerald-500/10', 'text-emerald-300', 'border-emerald-400/10'],
    orange: ['bg-orange-500/10', 'text-orange-300', 'border-orange-400/10'],
  };
  const [bg, color, border] = tones[tone] || tones.blue;
  return (
    <article className="group min-w-0 rounded-xl border border-white/[0.06] bg-[#151d2f] px-5 py-4 transition duration-200 hover:-translate-y-0.5 hover:border-white/[0.11]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">{label}</p>
          <p className="mt-2 truncate text-[22px] font-bold tracking-tight text-white">{value}</p>
        </div>
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${bg} ${color} ${border}`}>
          <Icon className="h-[18px] w-[18px]" />
        </div>
      </div>
      {change && (
        <div className="mt-3 flex items-center gap-1 text-[11px] text-slate-400">
          {change.positive ? (
            <ArrowUpRight className="h-3.5 w-3.5 text-emerald-400" />
          ) : (
            <ArrowDownRight className="h-3.5 w-3.5 text-orange-400" />
          )}
          <span>{change.label}</span>
        </div>
      )}
    </article>
  );
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-white/10 bg-[#0d1424] px-3 py-2 shadow-2xl">
      {label && <p className="mb-1 text-[10px] font-bold uppercase text-slate-500">{label}</p>}
      {payload.map((item) => (
        <p key={item.dataKey || item.name} className="text-xs font-semibold" style={{ color: item.color }}>
          {item.name}: {typeof item.value === 'number' ? formatINR(item.value, { compact: true }) : item.value}
        </p>
      ))}
    </div>
  );
}

const panelClass = 'overflow-hidden rounded-xl border border-white/[0.06] bg-[#151d2f]';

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
  const monthlyData = useMemo(
    () =>
      (overview?.monthlyExpenses || []).map((item) => ({
        month: item._id?.slice(5) || item._id,
        expenses: item.expenses || 0,
        count: item.count || 0,
      })),
    [overview]
  );

  const statusData = useMemo(
    () => [
      { name: 'Approved', value: metrics?.approvedExpenses || 0, color: '#10b981' },
      { name: 'Pending', value: metrics?.pendingExpenses || 0, color: '#f59e0b' },
      { name: 'Rejected', value: metrics?.rejectedExpenses || 0, color: '#ef5da8' },
    ],
    [metrics]
  );

  const title = {
    overview: 'Dashboard',
    users: 'User Management',
    transactions: 'Transactions',
    activity: 'Activity Log',
    settings: 'Settings',
  }[section];

  return (
    <div className="text-slate-100">
      <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-violet-400">FinLedger / {title}</p>
          <h1 className="mt-1 text-xl font-bold tracking-tight text-white">Good day, Administrator</h1>
        </div>
        <p className="text-xs text-slate-500">{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}</p>
      </div>

      {error && (
        <div className="mb-5 rounded-lg border border-red-400/20 bg-red-400/[0.08] px-4 py-3 text-sm text-red-300">{error}</div>
      )}

      {loading && !overview ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => <div key={item} className="h-[104px] animate-pulse rounded-xl bg-white/[0.05]" />)}
        </div>
      ) : (
        <>
          {(section === 'overview' || section === 'transactions') && (
            <section className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard icon={Users} label="Registered users" value={metrics?.totalUsers ?? 0} change={{ label: 'Live directory', positive: true }} tone="blue" />
              <StatCard icon={UserCheck} label="Active users" value={metrics?.activeUsers ?? 0} change={{ label: 'Account availability', positive: true }} tone="green" />
              <StatCard icon={CircleDollarSign} label="Transactions" value={metrics?.totalTransactions ?? 0} change={{ label: 'Recorded financial activity', positive: true }} tone="cyan" />
              <StatCard icon={WalletCards} label="Outstanding" value={formatINR(metrics?.outstandingReimbursements || 0)} change={{ label: 'Awaiting decision', positive: false }} tone="orange" />
            </section>
          )}

          {section === 'overview' && (
            <section className="mb-4 grid gap-4 xl:grid-cols-[minmax(260px,.72fr)_minmax(0,1.28fr)]">
              <div className={panelClass}>
                <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
                  <div><h2 className="text-sm font-bold text-white">Expense status</h2><p className="mt-0.5 text-[10px] text-slate-500">Distribution by request count</p></div>
                  <button type="button" className="text-slate-500 hover:text-slate-300">•••</button>
                </div>
                <div className="relative h-[250px] px-3">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="48%" innerRadius={62} outerRadius={86} paddingAngle={3} stroke="none">
                        {statusData.map((item) => <Cell key={item.name} fill={item.color} />)}
                      </Pie>
                      <Tooltip content={<ChartTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pt-2">
                    <strong className="text-2xl text-white">{metrics?.totalTransactions || 0}</strong>
                    <span className="text-[10px] text-slate-500">Total records</span>
                  </div>
                </div>
              </div>

              <div className={panelClass}>
                <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
                  <div><h2 className="text-sm font-bold text-white">Monthly expenses</h2><p className="mt-0.5 text-[10px] text-slate-500">Recorded spend over time</p></div>
                  <div className="flex items-center gap-3 text-[10px] text-slate-500"><span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-violet-500" />Expense</span></div>
                </div>
                <div className="h-[250px] px-2 pt-3">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyData} margin={{ top: 8, right: 12, bottom: 8, left: 4 }}>
                      <CartesianGrid stroke="#253047" strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(value) => formatINR(value, { compact: true })} />
                      <Tooltip content={<ChartTooltip />} cursor={{ fill: '#1e293b', opacity: 0.35 }} />
                      <Bar name="Expense" dataKey="expenses" fill="#7c3aed" radius={[5, 5, 0, 0]} maxBarSize={42} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </section>
          )}

          {(section === 'overview' || section === 'users') && (
            <section className={`${panelClass} mb-4`}>
              <div className="flex flex-col gap-3 border-b border-white/[0.06] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div><h2 className="text-sm font-bold text-white">User directory</h2><p className="mt-0.5 text-[10px] text-slate-500">Accounts and access status</p></div>
                <div className="flex gap-2">
                  <div className="relative"><Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search users" className="h-9 w-44 rounded-lg border border-white/[0.07] bg-[#0e1627] pl-8 pr-3 text-xs text-white outline-none placeholder:text-slate-600 focus:border-violet-400/50" /></div>
                  <select value={status} onChange={(event) => setStatus(event.target.value)} className="h-9 rounded-lg border border-white/[0.07] bg-[#0e1627] px-3 text-xs text-slate-300 outline-none"><option value="">All status</option><option value="active">Active</option><option value="inactive">Inactive</option></select>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-black/[0.08] text-[9px] uppercase tracking-[0.14em] text-slate-500"><tr><th className="px-5 py-3">Member</th><th className="px-5 py-3">Department</th><th className="px-5 py-3">Role</th><th className="px-5 py-3">Status</th><th className="px-5 py-3 text-right">Control</th></tr></thead>
                  <tbody className="divide-y divide-white/[0.055]">
                    {users.map((user) => (
                      <tr key={user.id} className="transition hover:bg-white/[0.025]">
                        <td className="px-5 py-3.5"><p className="font-semibold text-white">{user.name}</p><p className="mt-0.5 text-[11px] text-slate-500">{user.email}</p></td>
                        <td className="px-5 py-3.5 text-xs text-slate-400">{user.department || 'Unassigned'}</td>
                        <td className="px-5 py-3.5"><select value={user.role} onChange={(event) => updateUser(user.id, { role: event.target.value })} className="rounded-md border border-white/[0.07] bg-[#0e1627] px-2 py-1.5 text-[11px] text-slate-300"><option>Employee</option><option>Manager</option><option>Admin</option><option>Super Admin</option></select></td>
                        <td className="px-5 py-3.5"><span className={`rounded-full border px-2 py-1 text-[9px] font-bold ${user.isActive ? 'border-emerald-400/20 bg-emerald-400/10 text-emerald-300' : 'border-red-400/20 bg-red-400/10 text-red-300'}`}>{user.isActive ? 'ACTIVE' : 'INACTIVE'}</span></td>
                        <td className="px-5 py-3.5 text-right"><button type="button" onClick={() => updateUser(user.id, { isActive: !user.isActive })} className="rounded-md border border-white/[0.07] px-3 py-1.5 text-[11px] font-semibold text-slate-300 hover:border-violet-400/40 hover:text-violet-300">{user.isActive ? 'Deactivate' : 'Activate'}</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {(section === 'overview' || section === 'transactions') && (
            <section className={`${panelClass} mb-4`}>
              <div className="border-b border-white/[0.06] px-5 py-4"><h2 className="text-sm font-bold text-white">Recent transactions</h2><p className="mt-0.5 text-[10px] text-slate-500">Latest submitted financial records</p></div>
              <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-black/[0.08] text-[9px] uppercase tracking-[0.14em] text-slate-500"><tr><th className="px-5 py-3">Reference</th><th className="px-5 py-3">Submitter</th><th className="px-5 py-3">Amount</th><th className="px-5 py-3">Status</th></tr></thead><tbody className="divide-y divide-white/[0.055]">{expenses.map((expense) => (<tr key={expense._id} className="hover:bg-white/[0.025]"><td className="px-5 py-3.5"><p className="font-semibold text-white">{expense.expenseCode}</p><p className="mt-0.5 text-[11px] text-slate-500">{expense.vendor}</p></td><td className="px-5 py-3.5 text-xs text-slate-300">{expense.employeeName}</td><td className="px-5 py-3.5 font-bold text-white">{formatINR(expense.amount)}</td><td className="px-5 py-3.5"><span className="rounded-full border border-white/[0.08] px-2 py-1 text-[9px] font-bold text-slate-300">{expense.status}</span></td></tr>))}</tbody></table></div>
            </section>
          )}

          {(section === 'overview' || section === 'activity') && (
            <section className={`${panelClass} p-5`}><div className="mb-4 flex items-center gap-2"><Activity className="h-4 w-4 text-violet-400" /><h2 className="text-sm font-bold text-white">Activity trail</h2></div><div className="grid gap-3 lg:grid-cols-2">{activity.map((log) => (<div key={log._id} className="rounded-lg border border-white/[0.055] bg-black/[0.08] p-3.5"><p className="text-[11px] font-bold text-slate-200">{log.action.replaceAll('_', ' ')}</p><p className="mt-1 text-[11px] text-slate-500">{log.actorName} · {new Date(log.createdAt).toLocaleString()}</p></div>))}{activity.length === 0 && <p className="text-sm text-slate-500">No activity recorded yet.</p>}</div></section>
          )}

          {section === 'settings' && (
            <section className={`${panelClass} p-6`}><h2 className="text-sm font-bold text-white">Administrative settings</h2><p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">Configure permissions and notifications through secure environment-backed controls.</p></section>
          )}
        </>
      )}
    </div>
  );
}
