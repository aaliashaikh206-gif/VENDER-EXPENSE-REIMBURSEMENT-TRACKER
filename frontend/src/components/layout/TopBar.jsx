import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Briefcase,
  Calendar,
  CheckCheck,
  CheckCircle2,
  Clock,
  Menu,
  Search,
  UserCircle2,
  XCircle,
} from 'lucide-react';
import { useExpenses } from '../../context/ExpenseContext';
import { ROLES } from '../../data/constants';
import { getInitials } from '../../utils/formatters';

const PAGE_TITLES = {
  dashboard: 'Dashboard',
  submit: 'Submit Expense',
  expenses: 'All Expenses',
  myExpenses: 'My Expenses',
  approvals: 'Approval Queue',
  reports: 'Reports & Analytics',
  departments: 'Departments',
  settings: 'Settings',
};

export function TopBar({ onOpenMobile }) {
  const {
    activePage,
    globalSearch,
    setGlobalSearch,
    navigateTo,
    role,
    switchRole,
    profile,
    notifications,
    stats,
    markAllNotificationsRead,
    markNotificationRead,
    setSelectedExpenseId,
  } = useExpenses();

  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const currentDateLabel = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (globalSearch.trim()) {
      navigateTo(role === ROLES.MANAGER ? 'expenses' : 'myExpenses', {
        filterPreset: { search: globalSearch.trim() },
      });
    }
  };

  return (
    <header className="sticky top-0 z-30 h-[72px] bg-white/90 dark:bg-[#111827]/95 backdrop-blur-xl border-b border-slate-200/80 dark:border-slate-800 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
      {/* Left: mobile menu + page title / search */}
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <button
          type="button"
          onClick={onOpenMobile}
          className="lg:hidden p-2 -ml-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="hidden xl:block shrink-0 mr-2">
          <h1 className="text-base font-bold text-navy-950 dark:text-white leading-tight">
            {PAGE_TITLES[activePage] || 'Dashboard'}
          </h1>
        </div>

        <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={globalSearch}
            onChange={(e) => {
              const val = e.target.value;
              setGlobalSearch(val);
              if (activePage === 'expenses') {
                // Keep synced in real time on All Expenses
              }
            }}
            placeholder="Search vendor, ID, or employee... (Enter)"
            className="w-full h-10 pl-10 pr-4 rounded-xl bg-slate-100/80 dark:bg-slate-800 border border-transparent focus:border-royal-600 focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-royal-600/10 text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 transition-all"
          />
        </form>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Role Switcher */}
        <div
          className="hidden sm:flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700"
          role="group"
          aria-label="Role switcher"
        >
          <button
            type="button"
            onClick={() => switchRole(ROLES.EMPLOYEE)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              role === ROLES.EMPLOYEE
                ? 'bg-white dark:bg-slate-900 text-navy-950 dark:text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            <UserCircle2 className="w-3.5 h-3.5" />
            Employee
          </button>
          <button
            type="button"
            onClick={() => switchRole(ROLES.MANAGER)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              role === ROLES.MANAGER
                ? 'bg-navy-950 text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            Manager
          </button>
        </div>

        {/* Current Date */}
        <div className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/60 dark:border-slate-700/70 text-xs font-medium text-slate-600 dark:text-slate-300">
          <Calendar className="w-3.5 h-3.5 text-royal-600 dark:text-blue-400" />
          <span>{currentDateLabel}</span>
        </div>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            className="relative p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/70 dark:border-slate-700/70 text-slate-600 dark:text-slate-300 transition-colors"
            aria-label="Notifications"
          >
            <Bell className="w-[18px] h-[18px]" />
            {stats.unreadNotifications > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white dark:ring-slate-900">
                {stats.unreadNotifications > 9 ? '9+' : stats.unreadNotifications}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="animate-modal absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-modal overflow-hidden z-50">
              <div className="px-4 py-3 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Notifications
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {stats.unreadNotifications} unread updates
                  </p>
                </div>
                {stats.unreadNotifications > 0 && (
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-royal-600 hover:text-royal-700 dark:text-blue-400"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                {notifications.length === 0 ? (
                  <p className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                    You&apos;re all caught up!
                  </p>
                ) : (
                  notifications.slice(0, 8).map((item) => {
                    const Icon =
                      item.type === 'approved'
                        ? CheckCircle2
                        : item.type === 'rejected'
                          ? XCircle
                          : Clock;
                    const color =
                      item.type === 'approved'
                        ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60'
                        : item.type === 'rejected'
                          ? 'text-red-600 bg-red-50 dark:bg-red-950/60'
                          : 'text-amber-600 bg-amber-50 dark:bg-amber-950/60';

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          markNotificationRead(item.id);
                          setNotifOpen(false);
                          if (item.expenseId) setSelectedExpenseId(item.expenseId);
                        }}
                        className={`w-full text-left px-4 py-3 flex items-start gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors ${
                          !item.read ? 'bg-blue-50/40 dark:bg-blue-950/20' : ''
                        }`}
                      >
                        <span className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${color}`}>
                          <Icon className="w-4 h-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                              {item.title}
                            </p>
                            <span className="text-[10px] text-slate-400 shrink-0">
                              {item.time}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                            {item.message}
                          </p>
                        </div>
                        {!item.read && (
                          <span className="w-2 h-2 rounded-full bg-royal-600 shrink-0 mt-2" />
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Profile */}
        <button
          type="button"
          onClick={() => navigateTo('settings')}
          className="flex items-center gap-2.5 pl-1 pr-1 sm:pr-2 py-1 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-left"
          title="Open profile & settings"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-navy-950 to-royal-600 text-white text-xs font-bold flex items-center justify-center shadow-sm shrink-0">
            {getInitials(profile.name)}
          </div>
          <div className="hidden xl:block leading-tight max-w-[140px]">
            <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
              {profile.name}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {role} • {profile.department}
            </p>
          </div>
        </button>
      </div>
    </header>
  );
}
