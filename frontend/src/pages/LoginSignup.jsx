import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  CheckCircle2,
  Eye,
  EyeOff,
  FilePlus2,
  Lock,
  Mail,
  ShieldCheck,
  User,
  UserCircle2,
} from 'lucide-react';
import { useExpenses } from '../context/ExpenseContext';
import { DEPARTMENTS, ROLES } from '../data/constants';

export function LoginSignup({ initialMode = 'login' }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { login, register, demoLogin, authLoading } = useExpenses();

  const [mode, setMode] = useState(
    location.pathname === '/signup' ? 'signup' : initialMode
  );
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Signup state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [departmentName, setDepartmentName] = useState('IT');
  const [role, setRole] = useState(ROLES.EMPLOYEE);
  const [title, setTitle] = useState('');

  useEffect(() => {
    setMode(location.pathname === '/signup' ? 'signup' : 'login');
    setError('');
  }, [location.pathname]);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    navigate(nextMode === 'signup' ? '/signup' : '/login');
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!loginEmail.trim() || !loginPassword) {
      setError('Please enter both email and password.');
      return;
    }
    const res = await login(loginEmail.trim(), loginPassword);
    if (!res.ok) setError(res.error || 'Invalid credentials.');
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !email.trim() || !password) {
      setError('Full name, email, and password are required.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    const res = await register({
      name: name.trim(),
      email: email.trim(),
      password,
      departmentName,
      role,
      title: title.trim() || (role === ROLES.MANAGER ? 'Department Manager' : 'Team Member'),
    });
    if (!res.ok) setError(res.error || 'Could not create account.');
  };

  return (
    <div className="min-h-screen bg-[#F4F7FB] dark:bg-[#0B1120] flex items-center justify-center p-4 sm:p-6 lg:p-10">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-card-hover">
        {/* Left Brand Panel */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[#111827] via-[#172554] to-[#4338CA] text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -right-14 -top-14 w-56 h-56 rounded-full bg-white/5 blur-2xl pointer-events-none" />
          <div className="absolute -left-10 -bottom-16 w-56 h-56 rounded-full bg-royal-500/20 blur-2xl pointer-events-none" />

          <div className="relative">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-indigo-950/30">
                <ShieldCheck className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-lg font-bold tracking-tight leading-tight">FinLedger</p>
                <p className="text-xs text-blue-200/80">Vendor Expense &amp; Reimburse</p>
              </div>
            </div>

            <h1 className="mt-8 text-2xl sm:text-3xl font-bold tracking-tight leading-snug">
              Enterprise expense tracking, simplified.
            </h1>
            <p className="mt-3 text-sm text-blue-100/80 leading-relaxed">
              Submit vendor receipts, automate manager approvals, and monitor department budgets
              from one unified finance platform.
            </p>

            <div className="mt-8 space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
                  <FilePlus2 className="w-4 h-4 text-blue-200" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">Employee Portal</p>
                  <p className="text-xs text-blue-100/75">
                    Submit expenses with receipt previews and track personal reimbursement reports.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">Manager Approval Queue</p>
                  <p className="text-xs text-blue-100/75">
                    Review all employee requests, approve or reject with reasons, and manage departments.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
                  <BarChart3 className="w-4 h-4 text-blue-200" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">Live Analytics &amp; CSV Export</p>
                  <p className="text-xs text-blue-100/75">
                    Role-scoped dashboards, monthly spending charts, and instant CSV exports.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="relative mt-10 pt-6 border-t border-white/10 text-xs text-blue-200/70">
            FinLedger Enterprise Pvt. Ltd. • Secure JWT Workspace
          </div>
        </div>

        {/* Right Auth Form Panel */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
          {/* Mode Switcher Tabs */}
          <div className="flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 mb-6">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                mode === 'login'
                  ? 'bg-white dark:bg-slate-900 text-navy-950 dark:text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => switchMode('signup')}
              className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                mode === 'signup'
                  ? 'bg-white dark:bg-slate-900 text-navy-950 dark:text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              Create Account
            </button>
          </div>

          <div className="mb-6">
            <h2 className="text-xl sm:text-2xl font-bold text-navy-950 dark:text-white">
              {mode === 'login' ? 'Sign in to your workspace' : 'Create your FinLedger account'}
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {mode === 'login'
                ? 'Enter your work credentials to access your role-specific dashboard.'
                : 'Choose Employee or Manager role to get started immediately.'}
            </p>
          </div>

          {error && (
            <div className="mb-5 px-4 py-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/70 text-sm text-red-700 dark:text-red-300">
              {error}
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Work Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="you@finledger.co.in"
                    className="w-full h-11 pl-10 pr-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-royal-600 focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-royal-600/10 text-sm text-slate-900 dark:text-white outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full h-11 pl-10 pr-11 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-royal-600 focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-royal-600/10 text-sm text-slate-900 dark:text-white outline-none transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full h-11 rounded-xl bg-royal-600 hover:bg-royal-700 disabled:opacity-60 text-white font-semibold text-sm shadow-sm shadow-royal-600/20 inline-flex items-center justify-center gap-2 transition-all"
              >
                {authLoading ? 'Signing in...' : 'Sign In'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleSignupSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Rohan Malhotra"
                      className="w-full h-11 pl-10 pr-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-royal-600 focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-royal-600/10 text-sm text-slate-900 dark:text-white outline-none transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Work Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="rohan@finledger.co.in"
                      className="w-full h-11 pl-10 pr-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-royal-600 focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-royal-600/10 text-sm text-slate-900 dark:text-white outline-none transition-all"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Department
                  </label>
                  <select
                    value={departmentName}
                    onChange={(e) => setDepartmentName(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-royal-600 focus:bg-white dark:focus:bg-slate-900 text-sm text-slate-900 dark:text-white outline-none transition-all"
                  >
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Account Role
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setRole(ROLES.EMPLOYEE)}
                      className={`h-11 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all ${
                        role === ROLES.EMPLOYEE
                          ? 'bg-royal-600 text-white border-royal-600 shadow-sm'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <UserCircle2 className="w-4 h-4" />
                      Employee
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole(ROLES.MANAGER)}
                      className={`h-11 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all ${
                        role === ROLES.MANAGER
                          ? 'bg-navy-950 text-white border-navy-950 shadow-sm'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <Briefcase className="w-4 h-4" />
                      Manager
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Job Title (Optional)
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Software Engineer"
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-royal-600 focus:bg-white dark:focus:bg-slate-900 text-sm text-slate-900 dark:text-white outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min. 6 characters"
                      className="w-full h-11 pl-10 pr-11 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-royal-600 focus:bg-white dark:focus:bg-slate-900 text-sm text-slate-900 dark:text-white outline-none transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full h-11 rounded-xl bg-royal-600 hover:bg-royal-700 disabled:opacity-60 text-white font-semibold text-sm shadow-sm shadow-royal-600/20 inline-flex items-center justify-center gap-2 transition-all"
              >
                {authLoading ? 'Creating Account...' : 'Create Account'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* Quick Demo Access */}
          <div className="mt-7 pt-6 border-t border-slate-200/80 dark:border-slate-800">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 text-center">
              Quick Demo Access
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={authLoading}
                onClick={() => demoLogin(ROLES.EMPLOYEE)}
                className="h-10 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center justify-center gap-2 transition-all"
              >
                <UserCircle2 className="w-4 h-4 text-royal-600" />
                Demo Employee View
              </button>
              <button
                type="button"
                disabled={authLoading}
                onClick={() => demoLogin(ROLES.MANAGER)}
                className="h-10 px-4 rounded-xl border border-navy-950/20 dark:border-blue-500/30 bg-navy-950/5 dark:bg-blue-950/30 hover:bg-navy-950/10 dark:hover:bg-blue-950/50 text-xs font-semibold text-navy-950 dark:text-blue-300 inline-flex items-center justify-center gap-2 transition-all"
              >
                <Briefcase className="w-4 h-4 text-navy-950 dark:text-blue-400" />
                Demo Manager View
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
