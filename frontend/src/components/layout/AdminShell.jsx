import { useState } from 'react';
import {
  Activity,
  ChevronLeft,
  LayoutDashboard,
  Menu,
  ReceiptText,
  Settings,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useExpenses } from '../../context/ExpenseContext';

const adminNav = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'transactions', label: 'Transactions', icon: ReceiptText },
  { id: 'activity', label: 'Activity log', icon: Activity },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function AdminShell({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { profile, role, logout } = useExpenses();
  const section = location.pathname.split('/')[2] || 'overview';

  const handleNavigate = (id) => {
    navigate(id === 'overview' ? '/admin' : `/admin/${id}`);
    setMobileOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#0C1324] text-slate-100">
      {mobileOpen && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-label="Close admin navigation"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[272px] flex-col border-r border-white/[0.07] bg-[#111827] transition-transform duration-200 lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-[76px] items-center justify-between px-5">
          <button type="button" onClick={() => handleNavigate('overview')} className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-400/20 bg-indigo-400/10 text-indigo-300">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <span className="text-left">
              <span className="block text-sm font-bold text-white">FinLedger</span>
              <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-indigo-300">Administration</span>
            </span>
          </button>
          <button type="button" onClick={() => setMobileOpen(false)} className="rounded-lg p-2 text-slate-400 lg:hidden">
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-5">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">Control center</p>
          <div className="space-y-1">
            {adminNav.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${
                    active
                      ? 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow-lg shadow-indigo-950/30'
                      : 'text-slate-400 hover:bg-white/[0.05] hover:text-white'
                  }`}
                >
                  <Icon className="h-[18px] w-[18px]" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>

        <div className="border-t border-white/[0.07] p-4">
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="mb-2 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-400 hover:bg-white/[0.05] hover:text-white"
          >
            <ChevronLeft className="h-4 w-4" />
            Back to workspace
          </button>
          <div className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.03] p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-500 text-xs font-bold text-white">
              {profile.name?.charAt(0) || 'A'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-white">{profile.name}</p>
              <p className="truncate text-[10px] text-slate-500">{role}</p>
            </div>
            <button type="button" onClick={logout} className="text-[10px] font-bold text-slate-500 hover:text-red-300">
              EXIT
            </button>
          </div>
        </div>
      </aside>

      <div className="min-w-0 lg:pl-[272px]">
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-white/[0.07] bg-[#0C1324]/95 px-4 backdrop-blur-xl sm:px-7">
          <button type="button" onClick={() => setMobileOpen(true)} className="rounded-xl border border-white/10 p-2 text-slate-300 lg:hidden">
            <Menu className="h-5 w-5" />
          </button>
          <div className="hidden text-sm text-slate-500 sm:block">
            FinLedger <span className="mx-2 text-slate-700">/</span>{section === 'overview' ? 'Command center' : adminNav.find((item) => item.id === section)?.label}
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-emerald-400/20 bg-emerald-400/[0.08] px-3 py-2 text-xs font-bold text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            System live
          </div>
        </header>
        <main className="mx-auto max-w-[1500px] p-4 sm:p-7 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
