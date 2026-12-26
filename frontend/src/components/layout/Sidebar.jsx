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
    ? 'bg-gradient-to-b from-[#F5B700] via-[#E39600] to-[#C87600] border-[#B45309]/30 text-white'
    : 'bg-slate-900 border-slate-800 text-slate-200';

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
        className={`fixed inset-y-0 left-0 z-50 w-64 ${sidebarBg} border-r flex flex-col transition-transform duration-200 ease-out lg:translate-x-0 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className={`h-[72px] px-5 flex items-center justify-between border-b ${isNavy ? 'border-white/20' : 'border-white/10'}`}>
          <button
            type="button"
            onClick={() => handleNav('dashboard')}
            className="flex items-center gap-3 text-left group"
          >
            <img
              src="/Qwerty%20Nova.jpeg"
              alt="Qwerty Nova"
              className="w-10 h-10 rounded-xl object-cover shadow-md ring-1 ring-white/40 group-hover:scale-105 transition-transform shrink-0"
            />
            <div className="min-w-0">
              <p className="text-sm font-bold text-white leading-tight tracking-tight truncate">
                Qwerty Nova
              </p>
              <p className={`text-[11px] truncate ${isNavy ? 'text-white/85' : 'text-slate-300/80'}`}>
                FinLedger • Expense
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            className={`lg:hidden p-1.5 rounded-lg ${isNavy ? 'text-white hover:bg-white/15' : 'text-slate-300 hover:bg-white/10 hover:text-white'}`}
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3.5 py-5 space-y-1">
          <p className={`px-3 mb-2 text-[10px] font-bold uppercase tracking-[0.14em] ${isNavy ? 'text-white/75' : 'text-slate-400/80'}`}>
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
                    ? isNavy
                      ? 'bg-white text-[#9A5B00] font-semibold shadow-md'
                      : 'bg-royal-600 text-white shadow-md'
                    : isNavy
                      ? 'text-white/95 hover:bg-white/15 hover:text-white'
                      : 'text-slate-200 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`w-[18px] h-[18px] shrink-0 ${
                      isActive ? (isNavy ? 'text-[#B45309]' : 'text-white') : 'text-white/90'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>

                {item.showBadge && stats.pendingCount > 0 && (
                  <span
                    className={`shrink-0 px-2 py-0.5 rounded-full text-[11px] font-bold ${
                      isActive
                        ? 'bg-[#FEF3C7] text-[#9A5B00]'
                        : 'bg-white text-[#9A5B00]'
                    }`}
                  >
                    {stats.pendingCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Workspace Card + Sign Out */}
        <div className={`p-4 border-t space-y-2.5 ${isNavy ? 'border-white/20' : 'border-white/10'}`}>
          <div className={`rounded-xl border p-3.5 ${isNavy ? 'bg-white/15 border-white/25 backdrop-blur-sm' : 'bg-white/5 border-white/10'}`}>
            <div className="flex items-center justify-between gap-2">
              <span className={`text-[10px] font-bold uppercase tracking-wider ${isNavy ? 'text-white/80' : 'text-slate-300'}`}>
                Active Role
              </span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  isNavy
                    ? 'bg-white text-[#9A5B00]'
                    : isAdmin
                      ? 'bg-amber-900/15 text-amber-950 border border-amber-900/25'
                      : isManager
                        ? 'bg-emerald-600/15 text-emerald-800 border border-emerald-600/30'
                        : 'bg-white/15 text-white border border-white/20'
                }`}
              >
                {isAdmin ? 'Administrator' : role}
              </span>
            </div>
            <p className="mt-1.5 text-xs font-semibold text-white truncate">
              {company.name}
            </p>
            <p className={`text-[11px] truncate mt-0.5 ${isNavy ? 'text-white/85' : 'text-slate-300'}`}>
              {displayStats.totalCount} records • {displayStats.pendingCount} pending
            </p>
          </div>

          <button
            type="button"
            onClick={logout}
            className={`w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
              isNavy
                ? 'text-white hover:bg-white/15 border-white/30'
                : 'text-slate-300 hover:text-white hover:bg-white/10 border-white/10'
            }`}
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
