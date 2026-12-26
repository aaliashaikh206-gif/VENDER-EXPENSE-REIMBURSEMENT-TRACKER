import { useState } from 'react';
import {
  Bell,
  Briefcase,
  Building2,
  CheckCircle2,
  Moon,
  Palette,
  RotateCcw,
  Save,
  ShieldCheck,
  Sun,
  User,
  UserCircle2,
} from 'lucide-react';
import { useExpenses } from '../context/ExpenseContext';
import { DEPARTMENTS, ROLES } from '../data/constants';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { getInitials } from '../utils/formatters';

function ToggleSwitch({ checked, onChange, label, description }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5">
      <div>
        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{label}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${
          checked ? 'bg-royal-600' : 'bg-slate-300 dark:bg-slate-700'
        }`}
      >
        <span
          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}

const TABS = [
  { id: 'profile', label: 'User Profile', icon: User },
  { id: 'company', label: 'Company Info', icon: Building2 },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'theme', label: 'Theme Preferences', icon: Palette },
  { id: 'role', label: 'Demo Role', icon: ShieldCheck },
];

export function Settings() {
  const {
    profile,
    company,
    settings,
    role,
    updateProfile,
    updateCompany,
    updateSettings,
    switchRole,
    resetDemoData,
  } = useExpenses();

  const [activeTab, setActiveTab] = useState('profile');
  const [profileForm, setProfileForm] = useState(profile);
  const [companyForm, setCompanyForm] = useState(company);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (!profileForm.name.trim()) return;
    updateProfile({
      ...profileForm,
      name: profileForm.name.trim(),
      email: profileForm.email.trim(),
    });
  };

  const handleSaveCompany = (e) => {
    e.preventDefault();
    updateCompany(companyForm);
  };

  const toggleNotif = (key, val) => {
    updateSettings(
      {
        notifications: {
          ...settings.notifications,
          [key]: val,
        },
      },
      true
    );
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-bold text-navy-950 dark:text-white tracking-tight">
          Settings
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Manage your user profile, company billing details, notifications, theme, and active demo
          role.
        </p>
      </div>

      {/* Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Settings Sub-nav */}
        <div className="card p-2.5 lg:col-span-1 flex lg:flex-col gap-1 overflow-x-auto">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${
                  active
                    ? 'bg-gradient-to-r from-[#F5B700] via-[#E39600] to-[#C87600] text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-amber-50/70 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Settings Panel Content */}
        <div className="card p-6 lg:col-span-3">
          {/* USER PROFILE */}
          {activeTab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="space-y-6">
              <div className="flex flex-wrap items-center gap-4 pb-5 border-b border-slate-200/80 dark:border-slate-800">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#F5B700] to-[#C87600] text-white text-xl font-bold flex items-center justify-center shadow-md">
                  {getInitials(profileForm.name)}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {profileForm.name || 'User Profile'}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {profileForm.title} • {profileForm.employeeId}
                  </p>
                  <span className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-royal-50 text-royal-700 dark:bg-blue-950/60 dark:text-blue-300">
                    Active Role: {role}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label-text" htmlFor="prof-name">
                    Full Name
                  </label>
                  <input
                    id="prof-name"
                    type="text"
                    value={profileForm.name}
                    onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="label-text" htmlFor="prof-email">
                    Work Email
                  </label>
                  <input
                    id="prof-email"
                    type="email"
                    value={profileForm.email}
                    onChange={(e) => setProfileForm((p) => ({ ...p, email: e.target.value }))}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="label-text" htmlFor="prof-title">
                    Job Title
                  </label>
                  <input
                    id="prof-title"
                    type="text"
                    value={profileForm.title}
                    onChange={(e) => setProfileForm((p) => ({ ...p, title: e.target.value }))}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text" htmlFor="prof-dept">
                    Default Department
                  </label>
                  <select
                    id="prof-dept"
                    value={profileForm.department}
                    onChange={(e) => setProfileForm((p) => ({ ...p, department: e.target.value }))}
                    className="input-field"
                  >
                    {DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label-text" htmlFor="prof-empid">
                    Employee ID
                  </label>
                  <input
                    id="prof-empid"
                    type="text"
                    value={profileForm.employeeId}
                    onChange={(e) => setProfileForm((p) => ({ ...p, employeeId: e.target.value }))}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text" htmlFor="prof-phone">
                    Phone Number
                  </label>
                  <input
                    id="prof-phone"
                    type="text"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                    className="input-field"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end border-t border-slate-200/80 dark:border-slate-800">
                <button type="submit" className="btn-primary">
                  <Save className="w-4 h-4" />
                  Save Profile Changes
                </button>
              </div>
            </form>
          )}

          {/* COMPANY INFO */}
          {activeTab === 'company' && (
            <form onSubmit={handleSaveCompany} className="space-y-6">
              <div className="border-b border-slate-200/80 dark:border-slate-800 pb-4">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Company Information
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Organization details and annual department budget limits.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label-text" htmlFor="comp-name">
                    Display Company Name
                  </label>
                  <input
                    id="comp-name"
                    type="text"
                    value={companyForm.name}
                    onChange={(e) => setCompanyForm((c) => ({ ...c, name: e.target.value }))}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text" htmlFor="comp-gst">
                    GSTIN / Tax ID
                  </label>
                  <input
                    id="comp-gst"
                    type="text"
                    value={companyForm.gstNumber}
                    onChange={(e) => setCompanyForm((c) => ({ ...c, gstNumber: e.target.value }))}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text" htmlFor="comp-fy">
                    Fiscal Year
                  </label>
                  <input
                    id="comp-fy"
                    type="text"
                    value={companyForm.fiscalYear}
                    onChange={(e) => setCompanyForm((c) => ({ ...c, fiscalYear: e.target.value }))}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text" htmlFor="comp-curr">
                    Base Currency
                  </label>
                  <input
                    id="comp-curr"
                    type="text"
                    value={companyForm.currency}
                    readOnly
                    className="input-field bg-slate-50 dark:bg-slate-800/50 cursor-not-allowed"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="label-text" htmlFor="comp-addr">
                    Registered Office Address
                  </label>
                  <textarea
                    id="comp-addr"
                    rows={2}
                    value={companyForm.address}
                    onChange={(e) => setCompanyForm((c) => ({ ...c, address: e.target.value }))}
                    className="input-field resize-none"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
                  Department Budget Allocations (INR)
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {DEPARTMENTS.map((dept) => (
                    <div key={dept}>
                      <label className="label-text" htmlFor={`budget-${dept}`}>
                        {dept} Budget
                      </label>
                      <input
                        id={`budget-${dept}`}
                        type="number"
                        min="0"
                        step="5000"
                        value={companyForm.departmentBudgets?.[dept] ?? 0}
                        onChange={(e) =>
                          setCompanyForm((c) => ({
                            ...c,
                            departmentBudgets: {
                              ...c.departmentBudgets,
                              [dept]: Number(e.target.value) || 0,
                            },
                          }))
                        }
                        className="input-field"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex justify-end border-t border-slate-200/80 dark:border-slate-800">
                <button type="submit" className="btn-primary">
                  <Save className="w-4 h-4" />
                  Save Company Settings
                </button>
              </div>
            </form>
          )}

          {/* NOTIFICATIONS */}
          {activeTab === 'notifications' && (
            <div className="space-y-4">
              <div className="border-b border-slate-200/80 dark:border-slate-800 pb-4">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Notification Preferences
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Control which reimbursement workflow alerts appear in your notification feed.
                </p>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                <ToggleSwitch
                  checked={settings.notifications?.emailAlerts !== false}
                  onChange={(v) => toggleNotif('emailAlerts', v)}
                  label="Email Notification Digest"
                  description="Receive alerts for newly logged vendor expense submissions."
                />
                <ToggleSwitch
                  checked={settings.notifications?.approvalUpdates !== false}
                  onChange={(v) => toggleNotif('approvalUpdates', v)}
                  label="Approval Updates"
                  description="Notify immediately when a manager approves a reimbursement request."
                />
                <ToggleSwitch
                  checked={settings.notifications?.rejectionAlerts !== false}
                  onChange={(v) => toggleNotif('rejectionAlerts', v)}
                  label="Rejection Reason Alerts"
                  description="Alert submitters when an expense is rejected with feedback."
                />
                <ToggleSwitch
                  checked={settings.notifications?.pendingReminders !== false}
                  onChange={(v) => toggleNotif('pendingReminders', v)}
                  label="Pending Queue Reminders"
                  description="Surface reminders for expenses waiting more than 3 business days."
                />
                <ToggleSwitch
                  checked={Boolean(settings.notifications?.weeklyDigest)}
                  onChange={(v) => toggleNotif('weeklyDigest', v)}
                  label="Weekly Spend Summary"
                  description="Receive a Monday overview of department expenses and utilization."
                />
              </div>
            </div>
          )}

          {/* THEME PREFERENCES */}
          {activeTab === 'theme' && (
            <div className="space-y-6">
              <div className="border-b border-slate-200/80 dark:border-slate-800 pb-4">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Theme Preferences
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Customize workspace appearance, sidebar accent, and table density.
                </p>
              </div>

              {/* Color Mode */}
              <div>
                <p className="label-text">Color Mode</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
                  {[
                    { id: 'light', label: 'Enterprise Light', desc: 'Clean Light Grey canvas with crisp white cards', icon: Sun },
                    { id: 'dark', label: 'Executive Dark', desc: 'Low-glare Slate canvas for night reviews', icon: Moon },
                  ].map((mode) => {
                    const Icon = mode.icon;
                    const active = settings.theme === mode.id;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => updateSettings({ theme: mode.id })}
                        className={`text-left p-4 rounded-2xl border-2 transition-all flex items-start gap-3 ${
                          active
                            ? 'border-royal-600 bg-royal-50/60 dark:bg-blue-950/30'
                            : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <div className={`p-2.5 rounded-xl ${active ? 'bg-royal-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-bold text-slate-900 dark:text-white">{mode.label}</p>
                            {active && <CheckCircle2 className="w-4 h-4 text-royal-600" />}
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{mode.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sidebar Style */}
              <div>
                <p className="label-text">Sidebar Palette</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
                  {[
                    { id: 'navy', label: 'Golden Amber (Logo)', swatch: 'bg-gradient-to-br from-[#F5B700] to-[#C87600]' },
                    { id: 'slate', label: 'Charcoal Slate (#0F172A)', swatch: 'bg-slate-900' },
                  ].map((s) => {
                    const active = (settings.sidebarStyle || 'navy') === s.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => updateSettings({ sidebarStyle: s.id })}
                        className={`p-3.5 rounded-xl border-2 flex items-center gap-3 transition-all ${
                          active
                            ? 'border-royal-600 bg-royal-50/60 dark:bg-blue-950/30'
                            : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <span className={`w-9 h-9 rounded-lg ${s.swatch} shrink-0 shadow-sm`} />
                        <span className="text-sm font-semibold text-slate-800 dark:text-slate-100 flex-1 text-left">
                          {s.label}
                        </span>
                        {active && <CheckCircle2 className="w-4 h-4 text-royal-600" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Table Density */}
              <div>
                <p className="label-text">Table Density</p>
                <div className="flex flex-wrap gap-2 mt-2">
                  {['comfortable', 'compact'].map((density) => {
                    const active = settings.tableDensity === density;
                    return (
                      <button
                        key={density}
                        type="button"
                        onClick={() => updateSettings({ tableDensity: density })}
                        className={`px-4 py-2 rounded-xl text-sm font-semibold capitalize border transition-all ${
                          active
                            ? 'bg-gradient-to-r from-[#F5B700] to-[#C87600] text-white border-[#C87600]'
                            : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {density}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* DEMO ROLE */}
          {activeTab === 'role' && (
            <div className="space-y-6">
              <div className="border-b border-slate-200/80 dark:border-slate-800 pb-4">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Demo Role Selection
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Test both perspectives of the reimbursement workflow with a single click.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => switchRole(ROLES.EMPLOYEE)}
                  className={`text-left p-5 rounded-2xl border-2 transition-all ${
                    role === ROLES.EMPLOYEE
                      ? 'border-royal-600 bg-royal-50/60 dark:bg-blue-950/30'
                      : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="p-2.5 rounded-xl bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300">
                      <UserCircle2 className="w-6 h-6" />
                    </div>
                    {role === ROLES.EMPLOYEE && (
                      <span className="px-2.5 py-0.5 rounded-full bg-royal-600 text-white text-[11px] font-bold">
                        Active
                      </span>
                    )}
                  </div>
                  <h4 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                    Employee Mode
                  </h4>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Submit new vendor expenses, upload receipts, track claim statuses, and view
                    analytics. Approval actions are locked in read-only mode.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => switchRole(ROLES.MANAGER)}
                  className={`text-left p-5 rounded-2xl border-2 transition-all ${
                    role === ROLES.MANAGER
                      ? 'border-royal-600 dark:border-royal-500 bg-amber-50/70 dark:bg-amber-950/30'
                      : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="p-2.5 rounded-xl bg-gradient-to-br from-[#F5B700] to-[#C87600] text-white">
                      <Briefcase className="w-6 h-6" />
                    </div>
                    {role === ROLES.MANAGER && (
                      <span className="px-2.5 py-0.5 rounded-full bg-royal-600 text-white text-[11px] font-bold">
                        Active
                      </span>
                    )}
                  </div>
                  <h4 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                    Manager Mode
                  </h4>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Full access to the Approval Queue — inspect uploaded receipts, approve valid
                    claims, or reject requests with recorded feedback.
                  </p>
                </button>
              </div>

              {/* Reset Demo Data */}
              <div className="pt-5 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    Reset Demo Workspace Data
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Restore all sample expenses, notifications, department budgets, and preferences.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="btn-danger text-xs"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset Demo Data
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        isOpen={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={() => {
          resetDemoData();
        }}
        variant="danger"
        title="Reset All Demo Data?"
        confirmLabel="Yes, Restore Defaults"
        message="This will clear any newly submitted expenses, approvals, rejections, and custom settings from LocalStorage and reload the original sample dataset."
      />
    </div>
  );
}
