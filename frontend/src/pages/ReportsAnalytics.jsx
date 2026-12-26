import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Download,
  FilterX,
  TrendingUp,
  Wallet,
  XCircle,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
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
  MONTHS,
} from '../data/constants';
import { exportExpensesToCSV, formatDate, formatINR } from '../utils/formatters';

function ReportTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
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
                className="w-2.5 h-2.5 rounded-full"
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

export function ReportsAnalytics() {
  const {
    visibleExpenses: expenses,
    role,
    settings,
    addToast,
    setSelectedExpenseId,
  } = useExpenses();

  const isDark = settings.theme === 'dark';
  const axisTickColor = isDark ? '#94a3b8' : '#64748b';
  const gridColor = isDark ? '#1e293b' : '#e2e8f0';

  const availableYears = useMemo(() => {
    const years = new Set();
    expenses.forEach((e) => {
      const y = e.date?.slice(0, 4);
      if (y) years.add(y);
    });
    return Array.from(years).sort((a, b) => b.localeCompare(a));
  }, [expenses]);

  const [selectedYear, setSelectedYear] = useState('All');
  const [selectedMonth, setSelectedMonth] = useState('All');

  const filtered = useMemo(() => {
    return expenses.filter((e) => {
      if (!e.date) return false;
      const [y, m] = e.date.split('-');
      if (selectedYear !== 'All' && y !== selectedYear) return false;
      if (selectedMonth !== 'All' && String(Number(m)) !== selectedMonth) return false;
      return true;
    });
  }, [expenses, selectedYear, selectedMonth]);

  const kpis = useMemo(() => {
    const total = filtered.reduce((s, e) => s + Number(e.amount || 0), 0);
    const approved = filtered.filter((e) => e.status === 'Approved');
    const pending = filtered.filter((e) => e.status === 'Pending');
    const rejected = filtered.filter((e) => e.status === 'Rejected');
    return {
      total,
      totalCount: filtered.length,
      approved: approved.reduce((s, e) => s + Number(e.amount || 0), 0),
      approvedCount: approved.length,
      pending: pending.reduce((s, e) => s + Number(e.amount || 0), 0),
      pendingCount: pending.length,
      rejected: rejected.reduce((s, e) => s + Number(e.amount || 0), 0),
      rejectedCount: rejected.length,
    };
  }, [filtered]);

  // Category-wise breakdown for filtered records
  const categoryChartData = useMemo(() => {
    return CATEGORIES.map((cat) => ({
      name: cat,
      Amount: filtered
        .filter((e) => e.category === cat)
        .reduce((s, e) => s + Number(e.amount || 0), 0),
      color: CATEGORY_COLORS[cat],
    }))
      .filter((c) => c.Amount > 0)
      .sort((a, b) => b.Amount - a.Amount);
  }, [filtered]);

  // Department-wise breakdown for filtered records
  const departmentChartData = useMemo(() => {
    return DEPARTMENTS.map((dept) => {
      const items = filtered.filter((e) => e.department === dept);
      return {
        name: dept,
        Approved: items
          .filter((e) => e.status === 'Approved')
          .reduce((s, e) => s + Number(e.amount || 0), 0),
        Pending: items
          .filter((e) => e.status === 'Pending')
          .reduce((s, e) => s + Number(e.amount || 0), 0),
        Rejected: items
          .filter((e) => e.status === 'Rejected')
          .reduce((s, e) => s + Number(e.amount || 0), 0),
        color: DEPARTMENT_COLORS[dept],
      };
    });
  }, [filtered]);

  // Monthly Expense Trends (ignores month filter so user always sees full trend for chosen year!)
  const trendData = useMemo(() => {
    const yearFiltered = expenses.filter((e) =>
      selectedYear === 'All' ? true : e.date?.startsWith(selectedYear)
    );
    return MONTHS.map((m) => {
      const mm = m.value.padStart(2, '0');
      const items = yearFiltered.filter((e) => e.date?.split('-')[1] === mm);
      return {
        month: m.short,
        Total: items.reduce((s, e) => s + Number(e.amount || 0), 0),
        Approved: items
          .filter((e) => e.status === 'Approved')
          .reduce((s, e) => s + Number(e.amount || 0), 0),
      };
    });
  }, [expenses, selectedYear]);

  const periodLabel = useMemo(() => {
    if (selectedYear === 'All' && selectedMonth === 'All') return 'All Periods';
    const mName =
      selectedMonth === 'All'
        ? 'Full Year'
        : MONTHS.find((m) => m.value === selectedMonth)?.label || '';
    const yName = selectedYear === 'All' ? 'All Years' : selectedYear;
    return `${mName} ${yName}`.trim();
  }, [selectedMonth, selectedYear]);

  const handleExportCSV = () => {
    if (filtered.length === 0) {
      addToast({
        type: 'warning',
        title: 'No Records to Export',
        message: 'No expenses found for the selected month and year filter.',
      });
      return;
    }
    const slug = `${selectedYear.toLowerCase()}-${selectedMonth.toLowerCase()}`;
    exportExpensesToCSV(filtered, `expense-analytics-${slug}.csv`);
    addToast({
      type: 'success',
      title: 'CSV Report Exported',
      message: `Downloaded ${filtered.length} updated records (${periodLabel}).`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-navy-950 dark:text-white tracking-tight">
            Reports &amp; Analytics
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Financial performance insights for <strong className="text-slate-800 dark:text-white">{periodLabel}</strong> • Export live CSV ledgers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="input-field w-auto min-w-[140px]"
            aria-label="Filter by month"
          >
            <option value="All">All Months</option>
            {MONTHS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>

          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="input-field w-auto min-w-[120px]"
            aria-label="Filter by year"
          >
            <option value="All">All Years</option>
            {availableYears.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>

          {(selectedMonth !== 'All' || selectedYear !== 'All') && (
            <button
              type="button"
              onClick={() => {
                setSelectedMonth('All');
                setSelectedYear('All');
              }}
              className="btn-secondary px-3"
              title="Reset period filters"
            >
              <FilterX className="w-4 h-4" />
            </button>
          )}

          <button type="button" onClick={handleExportCSV} className="btn-navy">
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Monthly Expenses"
          value={formatINR(kpis.total)}
          subtitle={`${kpis.totalCount} records in ${periodLabel}`}
          icon={Wallet}
          tone="navy"
        />
        <StatCard
          title="Approved Expenses"
          value={formatINR(kpis.approved)}
          subtitle={`${kpis.approvedCount} approved reimbursements`}
          icon={CheckCircle2}
          tone="green"
        />
        <StatCard
          title="Pending Expenses"
          value={formatINR(kpis.pending)}
          subtitle={`${kpis.pendingCount} awaiting approval`}
          icon={Clock}
          tone="amber"
        />
        <StatCard
          title="Rejected Expenses"
          value={formatINR(kpis.rejected)}
          subtitle={`${kpis.rejectedCount} rejected requests`}
          icon={XCircle}
          tone="red"
        />
      </div>

      {/* Monthly Expense Trends Area Chart */}
      <section className="card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-royal-600 dark:text-blue-400" />
              Monthly Expense Trends ({selectedYear === 'All' ? 'All Years Combined' : selectedYear})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Total submitted spend vs approved payouts across January–December
            </p>
          </div>
        </div>

        <div className="h-[290px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="gradTotal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563EB" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#2563EB" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="gradApproved" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#16A34A" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#16A34A" stopOpacity={0.02} />
                </linearGradient>
              </defs>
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
              <Tooltip content={<ReportTooltip />} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
              <Area
                type="monotone"
                dataKey="Total"
                name="Total Submitted"
                stroke="#2563EB"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#gradTotal)"
              />
              <Area
                type="monotone"
                dataKey="Approved"
                name="Approved Spend"
                stroke="#16A34A"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#gradApproved)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Category & Department Breakdown Charts */}
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="card p-5 sm:p-6">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Category-wise Spending
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
            Expenditure distribution for {periodLabel}
          </p>

          {categoryChartData.length === 0 ? (
            <p className="py-16 text-center text-sm text-slate-400">
              No spending recorded for {periodLabel}.
            </p>
          ) : (
            <div className="h-[270px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={categoryChartData}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 10, bottom: 0 }}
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
                    tick={{ fill: axisTickColor, fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    width={96}
                  />
                  <Tooltip content={<ReportTooltip />} />
                  <Bar dataKey="Amount" radius={[0, 8, 8, 0]} barSize={22}>
                    {categoryChartData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="card p-5 sm:p-6">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Department-wise Spending
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
            Stacked status breakdown across departments ({periodLabel})
          </p>

          <div className="h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departmentChartData} margin={{ top: 6, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="name"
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
                <Tooltip content={<ReportTooltip />} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Bar dataKey="Approved" stackId="d" fill="#16A34A" maxBarSize={36} />
                <Bar dataKey="Pending" stackId="d" fill="#F59E0B" maxBarSize={36} />
                <Bar dataKey="Rejected" stackId="d" fill="#DC2626" radius={[6, 6, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Export Preview Table */}
      <section className="card overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Report Ledger Preview ({filtered.length} records)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              CSV export columns: Expense ID, Vendor, Category, Amount, Date, Department, Employee, Status, Rejection Reason
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs min-w-[820px]">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/70 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200/70 dark:border-slate-800">
                <th className="px-5 py-3">Expense ID</th>
                <th className="px-4 py-3">Vendor</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Employee</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-5 py-3">Rejection Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-5 py-10 text-center text-slate-400 text-sm">
                    No expense records match {periodLabel}.
                  </td>
                </tr>
              ) : (
                filtered.slice(0, 15).map((exp) => (
                  <tr
                    key={exp.id}
                    onClick={() => setSelectedExpenseId(exp.id)}
                    className="hover:bg-amber-50/50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors"
                  >
                    <td className="px-5 py-3 font-mono font-bold text-navy-950 dark:text-blue-300 whitespace-nowrap">
                      {exp.id}
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white max-w-[160px] truncate">
                      {exp.vendor}
                    </td>
                    <td className="px-4 py-3">
                      <CategoryBadge category={exp.category} />
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-700 dark:text-slate-300">
                      {exp.department}
                    </td>
                    <td className="px-4 py-3 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {exp.employee}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-slate-900 dark:text-white whitespace-nowrap">
                      {formatINR(exp.amount)}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {formatDate(exp.date)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={exp.status} />
                    </td>
                    <td className="px-5 py-3 text-slate-500 dark:text-slate-400 max-w-[200px] truncate">
                      {exp.rejectionReason || '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          {filtered.length > 15 && (
            <div className="px-5 py-2.5 text-[11px] text-slate-500 dark:text-slate-400 bg-slate-50/60 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800">
              Previewing first 15 of {filtered.length} records. Export CSV to download the complete dataset.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
