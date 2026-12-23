import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_COMPANY,
  DEFAULT_PROFILE,
  DEFAULT_SETTINGS,
  INITIAL_EXPENSES,
  INITIAL_NOTIFICATIONS,
} from '../data/seedData';
import { ROLES } from '../data/constants';
import { formatINR, generateExpenseId } from '../utils/formatters';

const STORAGE_KEYS = {
  expenses: 'vert_expenses_v1',
  profile: 'vert_profile_v1',
  company: 'vert_company_v1',
  settings: 'vert_settings_v1',
  role: 'vert_role_v1',
  notifications: 'vert_notifications_v1',
};

function loadFromStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function saveToStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

const ExpenseContext = createContext(null);

export function ExpenseProvider({ children }) {
  const [expenses, setExpenses] = useState(() => loadFromStorage(STORAGE_KEYS.expenses, INITIAL_EXPENSES));
  const [profile, setProfile] = useState(() => loadFromStorage(STORAGE_KEYS.profile, DEFAULT_PROFILE));
  const [company, setCompany] = useState(() => ({
    ...DEFAULT_COMPANY,
    ...loadFromStorage(STORAGE_KEYS.company, DEFAULT_COMPANY),
    departmentBudgets: {
      ...DEFAULT_COMPANY.departmentBudgets,
      ...(loadFromStorage(STORAGE_KEYS.company, DEFAULT_COMPANY)?.departmentBudgets || {}),
    },
  }));
  const [settings, setSettings] = useState(() => ({
    ...DEFAULT_SETTINGS,
    ...loadFromStorage(STORAGE_KEYS.settings, DEFAULT_SETTINGS),
    notifications: {
      ...DEFAULT_SETTINGS.notifications,
      ...(loadFromStorage(STORAGE_KEYS.settings, DEFAULT_SETTINGS)?.notifications || {}),
    },
  }));
  const [role, setRole] = useState(() => {
    const saved = loadFromStorage(STORAGE_KEYS.role, ROLES.MANAGER);
    return saved === ROLES.EMPLOYEE || saved === ROLES.MANAGER ? saved : ROLES.MANAGER;
  });
  const [notifications, setNotifications] = useState(() =>
    loadFromStorage(STORAGE_KEYS.notifications, INITIAL_NOTIFICATIONS)
  );

  // Navigation & cross-page filter handoff
  const [activePage, setActivePage] = useState('dashboard');
  const [globalSearch, setGlobalSearch] = useState('');
  const [expenseFilterPreset, setExpenseFilterPreset] = useState(null);
  const [selectedExpenseId, setSelectedExpenseId] = useState(null);

  // Transient UI toasts
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback(({ type = 'success', title, message, duration = 4000 }) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, type, title, message }]);
    if (duration > 0) {
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, duration);
    }
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Persist changes to LocalStorage
  useEffect(() => {
    const ok = saveToStorage(STORAGE_KEYS.expenses, expenses);
    if (!ok) {
      // Fallback: strip large base64 receipt previews so records always persist
      const lightweight = expenses.map((e) =>
        e.receiptPreview && e.receiptPreview.length > 50000 ? { ...e, receiptPreview: '' } : e
      );
      saveToStorage(STORAGE_KEYS.expenses, lightweight);
    }
  }, [expenses]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.profile, profile);
  }, [profile]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.company, company);
  }, [company]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.settings, settings);
    if (settings.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.role, role);
  }, [role]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.notifications, notifications);
  }, [notifications]);

  const navigateTo = useCallback((page, options = {}) => {
    if (options.filterPreset) {
      setExpenseFilterPreset({ ...options.filterPreset, _ts: Date.now() });
    }
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const pushNotification = useCallback((item) => {
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        time: 'Just now',
        read: false,
        ...item,
      },
      ...prev.slice(0, 19),
    ]);
  }, []);

  const submitExpense = useCallback(
    (payload) => {
      const id = generateExpenseId(expenses);
      const createdExpense = {
        id,
        vendor: payload.vendor.trim(),
        title: payload.title.trim(),
        category: payload.category,
        department: payload.department,
        employee: profile.name,
        employeeEmail: profile.email,
        amount: Number(payload.amount),
        date: payload.date,
        status: 'Pending',
        receiptName: payload.receiptName || '',
        receiptType: payload.receiptType || '',
        receiptSize: payload.receiptSize || 0,
        receiptPreview: payload.receiptPreview || '',
        receiptNote: (payload.receiptNote || '').trim(),
        description: (payload.description || '').trim(),
        rejectionReason: '',
        reviewedBy: '',
        reviewedAt: '',
        createdAt: new Date().toISOString(),
      };

      setExpenses((prev) => [createdExpense, ...prev]);

      pushNotification({
        title: 'Expense Submitted',
        message: `${profile.name} submitted ${id} (${payload.vendor.trim()} — ${formatINR(payload.amount)}).`,
        type: 'pending',
        expenseId: id,
      });

      addToast({
        type: 'success',
        title: 'Expense Submitted Successfully',
        message: `${id} has been saved and queued for manager approval.`,
      });

      return createdExpense;
    },
    [addToast, expenses, profile.email, profile.name, pushNotification]
  );

  const approveExpense = useCallback(
    (expenseId) => {
      const target = expenses.find((e) => e.id === expenseId);
      if (!target) return;

      const reviewer = role === ROLES.MANAGER ? profile.name : 'Finance Manager';
      setExpenses((prev) =>
        prev.map((exp) =>
          exp.id === expenseId
            ? {
                ...exp,
                status: 'Approved',
                rejectionReason: '',
                reviewedBy: reviewer,
                reviewedAt: new Date().toISOString(),
              }
            : exp
        )
      );

      if (settings.notifications?.approvalUpdates !== false) {
        pushNotification({
          title: 'Expense Approved',
          message: `${expenseId} (${target.vendor} — ${formatINR(target.amount)}) was approved.`,
          type: 'approved',
          expenseId,
        });
      }

      addToast({
        type: 'success',
        title: 'Expense Approved',
        message: `${expenseId} (${formatINR(target.amount)}) has been approved and analytics updated.`,
      });
    },
    [addToast, expenses, profile.name, pushNotification, role, settings.notifications]
  );

  const rejectExpense = useCallback(
    (expenseId, reason) => {
      const target = expenses.find((e) => e.id === expenseId);
      if (!target) return;

      const cleanReason = String(reason || '').trim() || 'Rejected by reviewer.';
      const reviewer = role === ROLES.MANAGER ? profile.name : 'Finance Manager';

      setExpenses((prev) =>
        prev.map((exp) =>
          exp.id === expenseId
            ? {
                ...exp,
                status: 'Rejected',
                rejectionReason: cleanReason,
                reviewedBy: reviewer,
                reviewedAt: new Date().toISOString(),
              }
            : exp
        )
      );

      if (settings.notifications?.rejectionAlerts !== false) {
        pushNotification({
          title: 'Expense Rejected',
          message: `${expenseId} (${target.vendor}) rejected: ${cleanReason}`,
          type: 'rejected',
          expenseId,
        });
      }

      addToast({
        type: 'warning',
        title: 'Expense Rejected',
        message: `${expenseId} has been marked Rejected with the saved reason.`,
      });
    },
    [addToast, expenses, profile.name, pushNotification, role, settings.notifications]
  );

  const deleteExpense = useCallback(
    (expenseId) => {
      setExpenses((prev) => prev.filter((e) => e.id !== expenseId));
      if (selectedExpenseId === expenseId) setSelectedExpenseId(null);
      addToast({
        type: 'info',
        title: 'Expense Removed',
        message: `${expenseId} was deleted from your records.`,
      });
    },
    [addToast, selectedExpenseId]
  );

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const markNotificationRead = useCallback((id) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const updateProfile = useCallback(
    (updates) => {
      setProfile((prev) => ({ ...prev, ...updates }));
      addToast({
        type: 'success',
        title: 'Profile Updated',
        message: 'Your user profile preferences have been saved.',
      });
    },
    [addToast]
  );

  const updateCompany = useCallback(
    (updates) => {
      setCompany((prev) => ({
        ...prev,
        ...updates,
        departmentBudgets: updates.departmentBudgets
          ? { ...prev.departmentBudgets, ...updates.departmentBudgets }
          : prev.departmentBudgets,
      }));
      addToast({
        type: 'success',
        title: 'Company Settings Saved',
        message: 'Company information and department budgets updated.',
      });
    },
    [addToast]
  );

  const updateSettings = useCallback(
    (updates, showToast = true) => {
      setSettings((prev) => ({
        ...prev,
        ...updates,
        notifications: updates.notifications
          ? { ...prev.notifications, ...updates.notifications }
          : prev.notifications,
      }));
      if (showToast) {
        addToast({
          type: 'success',
          title: 'Preferences Saved',
          message: 'Your workspace preferences have been applied.',
        });
      }
    },
    [addToast]
  );

  const switchRole = useCallback(
    (nextRole) => {
      if (nextRole !== ROLES.EMPLOYEE && nextRole !== ROLES.MANAGER) return;
      setRole(nextRole);
      addToast({
        type: 'info',
        title: `Switched to ${nextRole} Mode`,
        message:
          nextRole === ROLES.MANAGER
            ? 'You can now approve or reject pending expense requests.'
            : 'Viewing as Employee. Switch to Manager mode to review approvals.',
      });
    },
    [addToast]
  );

  const resetDemoData = useCallback(() => {
    setExpenses(INITIAL_EXPENSES);
    setNotifications(INITIAL_NOTIFICATIONS);
    setProfile(DEFAULT_PROFILE);
    setCompany(DEFAULT_COMPANY);
    setSettings(DEFAULT_SETTINGS);
    setRole(ROLES.MANAGER);
    setGlobalSearch('');
    setExpenseFilterPreset(null);
    setSelectedExpenseId(null);
    addToast({
      type: 'success',
      title: 'Demo Data Restored',
      message: 'All sample vendor expenses, budgets, and settings have been reset.',
    });
  }, [addToast]);

  const stats = useMemo(() => {
    const totalAmount = expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
    const pendingList = expenses.filter((e) => e.status === 'Pending');
    const approvedList = expenses.filter((e) => e.status === 'Approved');
    const rejectedList = expenses.filter((e) => e.status === 'Rejected');

    return {
      totalCount: expenses.length,
      totalAmount,
      pendingCount: pendingList.length,
      pendingAmount: pendingList.reduce((sum, e) => sum + Number(e.amount || 0), 0),
      approvedCount: approvedList.length,
      approvedAmount: approvedList.reduce((sum, e) => sum + Number(e.amount || 0), 0),
      rejectedCount: rejectedList.length,
      rejectedAmount: rejectedList.reduce((sum, e) => sum + Number(e.amount || 0), 0),
      unreadNotifications: notifications.filter((n) => !n.read).length,
    };
  }, [expenses, notifications]);

  const selectedExpense = useMemo(
    () => expenses.find((e) => e.id === selectedExpenseId) || null,
    [expenses, selectedExpenseId]
  );

  const value = useMemo(
    () => ({
      expenses,
      profile,
      company,
      settings,
      role,
      notifications,
      stats,
      activePage,
      globalSearch,
      expenseFilterPreset,
      selectedExpense,
      toasts,
      setActivePage,
      navigateTo,
      setGlobalSearch,
      setExpenseFilterPreset,
      setSelectedExpenseId,
      submitExpense,
      approveExpense,
      rejectExpense,
      deleteExpense,
      markAllNotificationsRead,
      markNotificationRead,
      updateProfile,
      updateCompany,
      updateSettings,
      switchRole,
      resetDemoData,
      addToast,
      dismissToast,
    }),
    [
      expenses,
      profile,
      company,
      settings,
      role,
      notifications,
      stats,
      activePage,
      globalSearch,
      expenseFilterPreset,
      selectedExpense,
      toasts,
      navigateTo,
      submitExpense,
      approveExpense,
      rejectExpense,
      deleteExpense,
      markAllNotificationsRead,
      markNotificationRead,
      updateProfile,
      updateCompany,
      updateSettings,
      switchRole,
      resetDemoData,
      addToast,
      dismissToast,
    ]
  );

  return <ExpenseContext.Provider value={value}>{children}</ExpenseContext.Provider>;
}

export function useExpenses() {
  const ctx = useContext(ExpenseContext);
  if (!ctx) {
    throw new Error('useExpenses must be used inside an ExpenseProvider.');
  }
  return ctx;
}
