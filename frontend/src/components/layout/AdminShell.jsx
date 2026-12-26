import { useState } from 'react';
import {
  Activity,
  Bell,
  ChevronLeft,
  LayoutDashboard,
  Menu,
  ReceiptText,
  Search,
  Settings,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useExpenses } from '../../context/ExpenseContext';

const adminNav = [
  { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'transactions', label: 'Transactions', icon: ReceiptText },
  { id: 'activity', label: 'Activity log', icon: Activity },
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
    <div className="min-h-screen bg-[#0c1221] text-slate-100">
      {mobileOpen && (
        <button type="button" className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={() => setMobileOpen(false)} aria-label="Close admin navigation" />
      )}

      <aside className={`fixed inset-y-0 left-0 z-50 flex w-[232px] flex-col border-r border-white/[0.055] bg-[#11182a] transition-transform duration-200 lg:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-16 items-center px-4">
          <button type="button" onClick={() => handleNavigate('overview')} className="flex items-center gap-3">
            <span className="relative flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 via-fuchsia-500 to-cyan-400 text-white shadow-lg shadow-violet-950/40">
              <ShieldCheck className="h-[18px] w-[18px]" />
            </span>
            <span className="text-left">
              <span className="block text-sm font-bold text-white">Admin Dashboard</span>
            </span>
          </button>
          <button type="button" onClick={() => setMobileOpen(false)} className="ml-auto rounded-lg p-2 text-slate-400 lg:hidden"><X className="h-5 w-5" /></button>
        </div>

        <nav className="flex-1 px-2.5 py-4">
          <p className="mb-2 px-3 text-[9px] font-bold uppercase tracking-[0.16em] text-slate-400">Management</p>
          <div className="space-y-1">
            {adminNav.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button key={item.id} type="button" onClick={() => handleNavigate(item.id)} className={`flex w-full items-center gap-3 rounded-lg px-3 py-[10px] text-[12px] font-semibold transition ${active ? 'bg-gradient-to-r from-violet-600 to-indigo-500 text-white shadow-lg shadow-violet-950/30' : 'text-slate-200 hover:bg-white/[0.045] hover:text-white'}`}>
                  <Icon className="h-4 w-4" />
                  {item.label}
                </button>
              );
            })}
          </div>
          <p className="mb-2 mt-5 px-3 text-[9px] font-bold uppercase tracking-[0.16em] text-slate-400">System</p>
          <button type="button" onClick={() => handleNavigate('settings')} className={`flex w-full items-center gap-3 rounded-lg px-3 py-[10px] text-[12px] font-semibold transition ${section === 'settings' ? 'bg-gradient-to-r from-violet-600 to-indigo-500 text-white' : 'text-slate-200 hover:bg-white/[0.045] hover:text-white'}`}>
            <Settings className="h-4 w-4" />
            Settings
          </button>
          <button type="button" onClick={() => navigate('/dashboard')} className="mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-[10px] text-[12px] font-semibold text-slate-200 transition hover:bg-white/[0.045] hover:text-white">
            <ChevronLeft className="h-4 w-4" />
            User workspace
          </button>
        </nav>

        <div className="border-t border-white/[0.055] p-3">
          <div className="flex items-center gap-2.5 rounded-lg border border-white/[0.06] bg-white/[0.025] p-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-cyan-400 text-xs font-bold text-white">{profile.name?.charAt(0) || 'A'}</div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-white">{profile.name}</p>
              <p className="truncate text-[10px] text-slate-300">Administrator</p>
            </div>
            <button type="button" onClick={logout} className="text-[10px] font-bold text-slate-300 hover:text-red-300">EXIT</button>
          </div>
        </div>
      </aside>

      <div className="min-w-0 lg:pl-[232px]">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/[0.055] bg-[#0c1221]/95 px-4 backdrop-blur-xl sm:px-5">
          <button type="button" onClick={() => setMobileOpen(true)} className="rounded-lg border border-white/10 p-2 text-slate-300 lg:hidden"><Menu className="h-5 w-5" /></button>
          <div className="hidden max-w-[280px] flex-1 sm:block">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input className="h-9 w-full rounded-lg border border-white/[0.06] bg-white/[0.025] pl-9 pr-3 text-xs text-white outline-none placeholder:text-slate-400" placeholder="Search workspace" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" className="rounded-lg p-2 text-slate-300 hover:bg-white/[0.045] hover:text-white"><Bell className="h-4 w-4" /></button>
            <div className="ml-1 flex h-9 items-center gap-2 rounded-lg border border-white/[0.06] bg-white/[0.025] px-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-md bg-violet-500 text-[10px] font-bold text-white">{profile.name?.charAt(0) || 'A'}</div>
              <p className="hidden max-w-24 truncate text-[11px] font-bold text-white sm:block">{profile.name}</p>
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-[1500px] p-4 sm:p-5 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
