import { useMemo } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  Cpu,
  Landmark,
  Megaphone,
  Truck,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useExpenses } from '../context/ExpenseContext';
import { DEPARTMENTS, DEPARTMENT_META } from '../data/constants';
import { formatINR } from '../utils/formatters';

const DEPT_ICONS = {
  IT: Cpu,
  HR: Users,
  Finance: Landmark,
  Marketing: Megaphone,
  Operations: Truck,
};

function DeptTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-card-hover px-3.5 py-2.5 text-xs">
      <p className="font-bold text-slate-900 dark:text-white mb-1">{label}</p>
      {payload.map((entry) => (
        <div key={entry.name} className="flex items-center justify-between gap-4">
          <span className="text-slate-600 dark:text-slate-300">{entry.name}</span>
          <span className="font-bold text-slate-900 dark:text-white">
            {formatINR(entry.value)}
          </span>
        </div>
      ))}
    </div>
  );
}

export function Departments() {
  const { expenses, company, navigateTo, settings } = useExpenses();
  const isDark = settings.theme === 'dark';

  const departmentSummaries = useMemo(() => {
    return DEPARTMENTS.map((dept) => {
      const items = expenses.filter((e) => e.department === dept);
      const approved = items.filter((e) => e.status === 'Approved');
      const pending = items.filter((e) => e.status === 'Pending');
      const rejected = items.filter((e) => e.status === 'Rejected');

      const totalSpend = items.reduce((s, e) => s + Number(e.amount || 0), 0);
      const approvedSpend = approved.reduce((s, e) => s + Number(e.amount || 0), 0);
      const pendingSpend = pending.reduce((s, e) => s + Number(e.amount || 0), 0);
      const budget = Number(company.departmentBudgets?.[dept] || 250000);
      const utilization = budget > 0 ? Math.min(100, Math.round((totalSpend / budget) * 100)) : 0;

      return {
        name: dept,
        totalSpend,
        count: items.length,
        approvedCount: approved.length,
        approvedSpend,
        pendingCount: pending.length,
        pendingSpend,
        rejectedCount: rejected.length,
        budget,
        utilization,
      };
    });
  }, [expenses, company.departmentBudgets]);

  const totalBudget = departmentSummaries.reduce((s, d) => s + d.budget, 0);
  const totalSpend = departmentSummaries.reduce((s, d) => s + d.totalSpend, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-navy-950 dark:text-white tracking-tight">
            Departments
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Spending summary, approval status, and budget tracking across all five business units.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs shadow-sm">
          <Building2 className="w-4 h-4 text-royal-600 dark:text-blue-400" />
          <span className="text-slate-500 dark:text-slate-400">Total Utilization:</span>
          <span className="font-bold text-navy-950 dark:text-white">
            {formatINR(totalSpend)} / {formatINR(totalBudget)}
          </span>
        </div>
      </div>

      {/* Department Cards Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {departmentSummaries.map((dept) => {
          const meta = DEPARTMENT_META[dept.name];
          const Icon = DEPT_ICONS[dept.name] || Building2;
          const isHigh = dept.utilization >= 85;
          const isMed = dept.utilization >= 60 && dept.utilization < 85;

          return (
            <article key={dept.name} className="card card-hover overflow-hidden flex flex-col">
              {/* Top Gradient Strip */}
              <div className={`h-2 bg-gradient-to-r ${meta.accent}`} />

              <div className="p-5 sm:p-6 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className={`p-3 rounded-xl ${meta.softBg} ${meta.softText}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                        {dept.name}
                      </h3>
                      <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {meta.costCenter} • Lead: {meta.head}
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-[11px] font-bold text-slate-700 dark:text-slate-300">
                    {dept.count} items
                  </span>
                </div>

                <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {meta.description}
                </p>

                {/* Total Spending */}
                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-end justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Total Spending
                      </p>
                      <p className="mt-0.5 text-2xl font-extrabold text-navy-950 dark:text-white tracking-tight">
                        {formatINR(dept.totalSpend)}
                      </p>
                    </div>
                    <span
                      className={`text-xs font-bold ${
                        isHigh
                          ? 'text-red-600 dark:text-red-400'
                          : isMed
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {dept.utilization}% of budget
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div className="mt-2.5 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isHigh ? 'bg-red-500' : isMed ? 'bg-amber-500' : 'bg-royal-600'
                      }`}
                      style={{ width: `${dept.utilization}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-[11px] text-slate-400">
                    Annual Allocation: {formatINR(dept.budget)}
                  </p>
                </div>

                {/* Status Mini Stats */}
                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/50 p-3">
                    <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Approved
                    </p>
                    <p className="mt-1 text-base font-bold text-slate-900 dark:text-white">
                      {dept.approvedCount}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {formatINR(dept.approvedSpend)}
                    </p>
                  </div>

                  <div className="rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900/50 p-3">
                    <p className="text-[11px] font-semibold text-amber-700 dark:text-amber-300 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> Pending
                    </p>
                    <p className="mt-1 text-base font-bold text-slate-900 dark:text-white">
                      {dept.pendingCount}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {formatINR(dept.pendingSpend)}
                    </p>
                  </div>
                </div>

                {/* Footer Action */}
                <button
                  type="button"
                  onClick={() =>
                    navigateTo('expenses', { filterPreset: { department: dept.name } })
                  }
                  className="mt-5 w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-navy-950 hover:text-white dark:hover:bg-royal-600 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors"
                >
                  View {dept.name} Expenses <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          );
        })}
      </section>

      {/* Budget vs Actual Chart */}
      <section className="card p-5 sm:p-6">
        <div className="mb-5">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Department Budget vs Actual Spending
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Compare live spend against configured allocations (update budgets in Settings)
          </p>
        </div>

        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={departmentSummaries} margin={{ top: 6, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={isDark ? '#1e293b' : '#e2e8f0'}
                vertical={false}
              />
              <XAxis
                dataKey="name"
                tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => formatINR(v, { compact: true })}
                width={64}
              />
              <Tooltip content={<DeptTooltip />} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
              <Bar dataKey="budget" name="Budget Allocation" fill="#94A3B8" radius={[6, 6, 0, 0]} maxBarSize={36} />
              <Bar dataKey="totalSpend" name="Actual Spend" fill="#2563EB" radius={[6, 6, 0, 0]} maxBarSize={36} />
              <Bar dataKey="approvedSpend" name="Approved" fill="#16A34A" radius={[6, 6, 0, 0]} maxBarSize={36} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
