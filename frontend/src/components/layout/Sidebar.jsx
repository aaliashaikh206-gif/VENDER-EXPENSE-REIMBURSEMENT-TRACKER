import {
  BarChart3,
  Building2,
  ClipboardCheck,
  FilePlus2,
  LayoutDashboard,
  LogOut,
  ReceiptText,
  Settings,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { useExpenses } from '../../context/ExpenseContext';
import { ROLES } from '../../data/constants';

export const EMPLOYEE_NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'submit', label: 'Submit Expense', icon: FilePlus2 },
  { id: 'myExpenses', label: 'My Expenses', icon: ReceiptText },
  { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const MANAGER_NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'submit', label: 'Submit Expense', icon: FilePlus2 },
  { id: 'expenses', label: 'All Expenses', icon: ReceiptText },
  { id: 'approvals', label: 'Approval Queue', icon: ClipboardCheck, showBadge: true },
  { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
  { id: 'departments', label: 'Departments', icon: Building2 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const ADMIN_NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'adminUsers', label: 'Users', icon: Users },
  { id: 'adminTransactions', label: 'Transactions', icon: ReceiptText },
  { id: 'submit', label: 'Submit Expense', icon: FilePlus2 },
  { id: 'myExpenses', label: 'My Expenses', icon: ClipboardCheck },
  { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar({ isMobileOpen, onCloseMobile }) {
  const { activePage, navigateTo, stats, visibleStats, settings, role, company, logout } =
    useExpenses();

  const isManager = role === ROLES.MANAGER;
  const isAdmin = role === ROLES.ADMIN || role === ROLES.SUPER_ADMIN;
  const navItems = isAdmin
    ? ADMIN_NAV_ITEMS
    : isManager
      ? MANAGER_NAV_ITEMS
      : EMPLOYEE_NAV_ITEMS;
  const displayStats = isManager || isAdmin ? stats : visibleStats;

  const isNavy = settings.sidebarStyle !== 'slate';
  const sidebarBg = isNavy
    ? 'bg-navy-950 border-navy-900/80'
    : 'bg-slate-900 border-slate-800';

  const handleNav = (id) => {
    navigateTo(id);
    onCloseMobile?.();
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-[1px] lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 ${sidebarBg} border-r text-slate-200 flex flex-col transition-transform duration-200 ease-out lg:translate-x-0 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="h-[72px] px-5 flex items-center justify-between border-b border-white/10">
          <button
            type="button"
            onClick={() => handleNav('dashboard')}
            className="flex items-center gap-3 text-left group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-royal-500 to-royal-700 flex items-center justify-center shadow-lg shadow-royal-600/30 group-hover:scale-105 transition-transform">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-white leading-tight tracking-tight">
                FinLedger
              </p>
              <p className="text-[11px] text-slate-300/80 truncate">
                Expense &amp; Reimburse
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-slate-300 hover:bg-white/10 hover:text-white"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3.5 py-5 space-y-1">
          <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400/80">
            {isAdmin ? 'Owner & Admin Menu' : isManager ? 'Manager Menu' : 'Employee Menu'}
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-royal-600 text-white shadow-md shadow-royal-600/30'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`w-[18px] h-[18px] shrink-0 ${
                      isActive ? 'text-white' : 'text-slate-300/80'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>

                {item.showBadge && stats.pendingCount > 0 && (
                  <span
                    className={`shrink-0 px-2 py-0.5 rounded-full text-[11px] font-bold ${
                      isActive
                        ? 'bg-white text-royal-700'
                        : 'bg-amber-500 text-slate-950'
                    }`}
                  >
                    {stats.pendingCount}
                  </span>
                )}
              </button>
            );
          })}
          {isAdmin && (
            <div className="pt-4 mt-4 border-t border-white/[0.08]">
              <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
                Executive Control
              </p>
              <button
                type="button"
                onClick={() => handleNav('admin')}
                className={`w-full flex items-center justify-between gap-2.5 px-3 py-3 rounded-xl text-sm font-semibold transition-all duration-150 ${
                  activePage === 'admin'
                    ? 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow-lg shadow-indigo-950/30'
                    : 'text-slate-200 bg-white/[0.04] border border-indigo-400/20 hover:border-indigo-400/40 hover:bg-indigo-400/[0.08]'
                }`}
              >
                <span className="flex items-center gap-3">
                  <ShieldCheck className="w-[18px] h-[18px]" />
                  <span>Admin Dashboard</span>
                </span>
                <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.8)]" />
              </button>
            </div>
          )}
        </nav>

        {/* Bottom Workspace Card + Sign Out */}
        <div className="p-4 border-t border-white/10 space-y-2.5">
          <div className="rounded-xl bg-white/5 border border-white/10 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
                Active Role
              </span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  isAdmin
                    ? 'bg-indigo-400/15 text-indigo-200 border border-indigo-300/30'
                    : isManager
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                      : 'bg-blue-500/20 text-blue-200 border border-blue-400/30'
                }`}
              >
                {isAdmin ? 'Administrator' : role}
              </span>
            </div>
            <p className="mt-1.5 text-xs font-semibold text-white truncate">
              {company.name}
            </p>
            <p className="text-[11px] text-slate-300 truncate mt-0.5">
              {displayStats.totalCount} records • {displayStats.pendingCount} pending
            </p>
          </div>

          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/10 border border-white/10 transition-all"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
