import { useMemo } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Eye,
  FilePlus2,
  TrendingUp,
  Wallet,
  XCircle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useExpenses } from '../context/ExpenseContext';
import { StatCard } from '../components/common/StatCard';
import { CategoryBadge, StatusBadge } from '../components/common/StatusBadge';
import {
  CATEGORIES,
  CATEGORY_COLORS,
  DEPARTMENTS,
  DEPARTMENT_COLORS,
  ROLES,
} from '../data/constants';
import { formatDate, formatINR, getInitials } from '../utils/formatters';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-card-hover px-3.5 py-2.5 text-xs">
      {label && (
        <p className="font-bold text-slate-900 dark:text-white mb-1.5 pb-1 border-b border-slate-100 dark:border-slate-800">
          {label}
        </p>
      )}
      <div className="space-y-1">
        {payload.map((entry) => (
          <div key={entry.name} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: entry.color || entry.payload?.fill }}
              />
              {entry.name}
            </span>
            <span className="font-bold text-slate-900 dark:text-white">
              {formatINR(entry.value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Dashboard() {
  const {
    visibleExpenses: expenses,
    visibleStats: stats,
    profile,
    role,
    navigateTo,
    setSelectedExpenseId,
    settings,
  } = useExpenses();

  const isDark = settings.theme === 'dark';
  const axisTickColor = isDark ? '#94a3b8' : '#64748b';
  const gridColor = isDark ? '#1e293b' : '#e2e8f0';

  // Monthly spending across last 8 active months (chronological)
  const monthlyData = useMemo(() => {
    const bucket = new Map();
    expenses.forEach((exp) => {
      if (!exp.date) return;
      const key = exp.date.slice(0, 7); // YYYY-MM
      if (!bucket.has(key)) {
        const [y, m] = key.split('-');
        const label = new Date(Number(y), Number(m) - 1, 1).toLocaleDateString('en-IN', {
          month: 'short',
          year: '2-digit',
        });
        bucket.set(key, { key, month: label, Approved: 0, Pending: 0, Rejected: 0 });
      }
      const entry = bucket.get(key);
      const amt = Number(exp.amount || 0);
      if (exp.status === 'Approved') entry.Approved += amt;
      else if (exp.status === 'Pending') entry.Pending += amt;
      else if (exp.status === 'Rejected') entry.Rejected += amt;
    });

    return Array.from(bucket.values())
      .sort((a, b) => a.key.localeCompare(b.key))
      .slice(-8);
  }, [expenses]);

  // Category-wise spending donut
  const categoryData = useMemo(() => {
    const totals = CATEGORIES.map((cat) => ({
      name: cat,
      value: expenses
        .filter((e) => e.category === cat)
        .reduce((sum, e) => sum + Number(e.amount || 0), 0),
      color: CATEGORY_COLORS[cat],
    })).filter((c) => c.value > 0);
    return totals.sort((a, b) => b.value - a.value);
  }, [expenses]);

  // Department-wise bar chart
  const departmentData = useMemo(() => {
    return DEPARTMENTS.map((dept) => {
      const items = expenses.filter((e) => e.department === dept);
      return {
        name: dept,
        Total: items.reduce((s, e) => s + Number(e.amount || 0), 0),
        Approved: items
          .filter((e) => e.status === 'Approved')
          .reduce((s, e) => s + Number(e.amount || 0), 0),
        Pending: items
          .filter((e) => e.status === 'Pending')
          .reduce((s, e) => s + Number(e.amount || 0), 0),
        color: DEPARTMENT_COLORS[dept],
      };
    });
  }, [expenses]);

  // Recent 6 expenses
  const recentExpenses = useMemo(() => {
    return [...expenses]
      .sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.createdAt || '').localeCompare(a.createdAt || ''))
      .slice(0, 6);
  }, [expenses]);

  const approvalRate = stats.totalCount
    ? Math.round((stats.approvedCount / stats.totalCount) * 100)
    : 0;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#F5B700] via-[#E39600] to-[#C87600] text-white p-6 sm:p-7 shadow-card relative overflow-hidden">
        <div className="absolute -right-12 -top-12 w-56 h-56 rounded-full bg-white/15 blur-2xl pointer-events-none" />
        <div className="absolute right-12 -bottom-16 w-48 h-48 rounded-full bg-amber-200/20 blur-2xl pointer-events-none" />

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/20 text-white text-[11px] font-semibold mb-2.5">
              <TrendingUp className="w-3.5 h-3.5" />
              {role} Console • Approval Rate {approvalRate}%
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              {profile?.name?.trim()
                ? `Welcome back, ${profile.name.trim().split(' ')[0]}`
                : 'Welcome to FinLedger'}
            </h2>
            <p className="mt-1.5 text-sm text-white/90 max-w-xl">
              Track vendor payouts, monitor department spend, and process reimbursement approvals
              in real time.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => navigateTo('submit')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#9A5B00] hover:bg-[#FAF7F2] font-semibold text-sm shadow-sm transition-all"
            >
              <FilePlus2 className="w-4 h-4" />
              Submit Expense
            </button>
            {role === ROLES.MANAGER && (
              <button
                type="button"
                onClick={() => navigateTo('approvals')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 text-white font-semibold text-sm transition-all"
              >
                <ClipboardCheck className="w-4 h-4" />
                Review Queue ({stats.pendingCount})
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 4 Summary KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Expenses"
          value={formatINR(stats.totalAmount)}
          subtitle={`Across ${stats.totalCount} recorded submissions`}
          badge={`${stats.totalCount} items`}
          icon={Wallet}
          tone="navy"
          onClick={() => navigateTo('expenses', { filterPreset: { status: 'All' } })}
        />
        <StatCard
          title="Pending Approvals"
          value={formatINR(stats.pendingAmount)}
          subtitle={`${stats.pendingCount} request${stats.pendingCount === 1 ? '' : 's'} awaiting review`}
          badge={role === ROLES.MANAGER ? 'Action due' : 'In review'}
          icon={Clock}
          tone="amber"
          onClick={() => navigateTo('approvals')}
        />
        <StatCard
          title="Approved Expenses"
          value={formatINR(stats.approvedAmount)}
          subtitle={`${stats.approvedCount} cleared for reimbursement`}
          badge={`${approvalRate}%`}
          icon={CheckCircle2}
          tone="green"
          onClick={() => navigateTo('expenses', { filterPreset: { status: 'Approved' } })}
        />
        <StatCard
          title="Rejected Expenses"
          value={formatINR(stats.rejectedAmount)}
          subtitle={`${stats.rejectedCount} returned with reason`}
          badge={`${stats.rejectedCount} flagged`}
          icon={XCircle}
          tone="red"
          onClick={() => navigateTo('expenses', { filterPreset: { status: 'Rejected' } })}
        />
      </section>

      {/* Primary Charts Row */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* Monthly Spending Bar Chart */}
        <div className="card p-5 sm:p-6 xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Monthly Spending Overview
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Breakdown by approval status across recent billing cycles (INR)
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('reports')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-royal-600 hover:text-royal-700 dark:text-blue-400"
            >
              Full Analytics <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} margin={{ top: 6, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="month"
                  tick={{ fill: axisTickColor, fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: axisTickColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => formatINR(v, { compact: true })}
                  width={62}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: isDark ? '#1e293b' : '#f1f5f9' }} />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ fontSize: '12px', paddingTop: '12px' }}
                />
                <Bar dataKey="Approved" stackId="a" fill="#16A34A" radius={[0, 0, 0, 0]} maxBarSize={38} />
                <Bar dataKey="Pending" stackId="a" fill="#F59E0B" radius={[0, 0, 0, 0]} maxBarSize={38} />
                <Bar dataKey="Rejected" stackId="a" fill="#DC2626" radius={[6, 6, 0, 0]} maxBarSize={38} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category-wise Spending Donut Chart */}
        <div className="card p-5 sm:p-6 flex flex-col">
          <div className="mb-3">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Category-wise Spending
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Share of total vendor spend by category
            </p>
          </div>

          <div className="h-[210px] w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={84}
                  paddingAngle={3}
                  strokeWidth={0}
                >
                  {categoryData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                Total
              </span>
              <span className="text-sm font-bold text-slate-900 dark:text-white">
                {formatINR(stats.totalAmount, { compact: true })}
              </span>
            </div>
          </div>

          <div className="mt-3 space-y-2 flex-1">
            {categoryData.map((cat) => {
              const pct = stats.totalAmount
                ? Math.round((cat.value / stats.totalAmount) * 100)
                : 0;
              return (
                <div key={cat.name} className="flex items-center justify-between gap-2 text-xs">
                  <span className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: cat.color }}
                    />
                    <span className="text-slate-700 dark:text-slate-300 font-medium truncate">
                      {cat.name}
                    </span>
                  </span>
                  <span className="text-slate-900 dark:text-white font-semibold shrink-0">
                    {formatINR(cat.value)}
                    <span className="ml-1.5 text-slate-400 font-normal">{pct}%</span>
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Department Chart + Recent Expenses */}
      <section className="grid grid-cols-1 xl:grid-cols-5 gap-5">
        {/* Department-wise Expense Chart */}
        <div className="card p-5 sm:p-6 xl:col-span-2">
          <div className="flex items-center justify-between gap-2 mb-5">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Department-wise Expenses
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Total expenditure by business unit
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('departments')}
              className="text-xs font-semibold text-royal-600 hover:text-royal-700 dark:text-blue-400"
            >
              Details
            </button>
          </div>

          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={departmentData}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 6, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
                <XAxis
                  type="number"
                  tick={{ fill: axisTickColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => formatINR(v, { compact: true })}
                />
                <YAxis
                  dataKey="name"
                  type="category"
                  tick={{ fill: axisTickColor, fontSize: 12, fontWeight: 500 }}
                  axisLine={false}
                  tickLine={false}
                  width={76}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: isDark ? '#1e293b' : '#f1f5f9' }} />
                <Bar dataKey="Total" name="Total Spend" radius={[0, 8, 8, 0]} barSize={24}>
                  {departmentData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Expenses Table */}
        <div className="card overflow-hidden xl:col-span-3 flex flex-col">
          <div className="px-5 sm:px-6 py-4 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Recent Expenses
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Latest vendor reimbursement activity across all departments
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('expenses')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-royal-600 hover:text-royal-700 dark:text-blue-400 shrink-0"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200/70 dark:border-slate-800">
                  <th className="px-5 py-3">Vendor / ID</th>
                  <th className="px-4 py-3 hidden sm:table-cell">Category</th>
                  <th className="px-4 py-3 hidden md:table-cell">Employee</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">View</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {recentExpenses.map((exp) => (
                  <tr
                    key={exp.id}
                    onClick={() => setSelectedExpenseId(exp.id)}
                    className="hover:bg-amber-50/50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                  >
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900 dark:text-white leading-tight truncate max-w-[180px]">
                        {exp.vendor}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {exp.id} • {formatDate(exp.date)}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 hidden sm:table-cell">
                      <CategoryBadge category={exp.category} />
                    </td>
                    <td className="px-4 py-3.5 hidden md:table-cell">
                      <div className="flex items-center gap-2">
                        <span className="w-7 h-7 rounded-full bg-amber-100 text-amber-900 dark:bg-slate-700 dark:text-slate-200 text-[10px] font-bold flex items-center justify-center shrink-0">
                          {getInitials(exp.employee)}
                        </span>
                        <span className="text-xs font-medium text-slate-700 dark:text-slate-300 truncate max-w-[110px]">
                          {exp.employee}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-right font-bold text-slate-900 dark:text-white whitespace-nowrap">
                      {formatINR(exp.amount)}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={exp.status} />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedExpenseId(exp.id);
                        }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-royal-600 hover:bg-blue-50 dark:hover:bg-blue-950/50 transition-colors"
                        aria-label={`View ${exp.id}`}
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
