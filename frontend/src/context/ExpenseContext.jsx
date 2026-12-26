import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  DEFAULT_COMPANY,
  DEFAULT_PROFILE,
  DEFAULT_SETTINGS,
  INITIAL_EXPENSES,
  INITIAL_NOTIFICATIONS,
} from '../data/seedData';
import { ROLES } from '../data/constants';
import { formatINR, generateExpenseId } from '../utils/formatters';
import { api, getAuthToken, setAuthToken } from '../utils/api';

const STORAGE_KEYS = {
  expenses: 'vert_expenses_v1',
  profile: 'vert_profile_v1',
  company: 'vert_company_v1',
  settings: 'vert_settings_v1',
  role: 'vert_role_v1',
  notifications: 'vert_notifications_v1',
  auth: 'vert_is_authenticated_v1',
};

export const PAGE_ROUTES = {
  dashboard: '/dashboard',
  submit: '/submit-expense',
  expenses: '/all-expenses',
  myExpenses: '/my-expenses',
  approvals: '/approval-queue',
  reports: '/reports',
  departments: '/departments',
  settings: '/settings',
  admin: '/admin',
  login: '/login',
  signup: '/signup',
};

const PATH_TO_PAGE = Object.entries(PAGE_ROUTES).reduce((acc, [key, path]) => {
  acc[path] = key;
  return acc;
}, {});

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
  const navigate = useNavigate();
  const location = useLocation();

  const [isAuthenticated, setIsAuthenticated] = useState(() => Boolean(getAuthToken()));
  const [authLoading, setAuthLoading] = useState(false);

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
    return Object.values(ROLES).includes(saved) ? saved : ROLES.MANAGER;
  });
  const [notifications, setNotifications] = useState(() =>
    loadFromStorage(STORAGE_KEYS.notifications, INITIAL_NOTIFICATIONS)
  );
  const [backendConnected, setBackendConnected] = useState(false);

  const activePage = PATH_TO_PAGE[location.pathname] || 'dashboard';
  const [globalSearch, setGlobalSearch] = useState('');
  const [expenseFilterPreset, setExpenseFilterPreset] = useState(null);
  const [selectedExpenseId, setSelectedExpenseId] = useState(null);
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

  const hydrateFromBackend = useCallback(async (userOverride = null) => {
    try {
      let userObj = userOverride;
      if (!userObj && getAuthToken()) {
        const me = await api.auth.me();
        userObj = me.user;
      }
      if (!userObj) return false;

      const [expRes, compRes, setRes, notifRes] = await Promise.all([
        api.expenses.list(),
        api.company.get(),
        api.settings.get(),
        api.notifications.list(),
      ]);

      setProfile({
        name: userObj.name,
        email: userObj.email,
        title: userObj.title || '',
        department: userObj.department || 'Finance',
        employeeId: userObj.employeeId || '',
        phone: userObj.phone || '',
      });
      setRole(
        userObj.role === ROLES.EMPLOYEE
          ? ROLES.EMPLOYEE
          : userObj.role === ROLES.ADMIN
            ? ROLES.ADMIN
            : userObj.role === ROLES.SUPER_ADMIN
              ? ROLES.SUPER_ADMIN
              : ROLES.MANAGER
      );
      if (Array.isArray(expRes?.expenses)) setExpenses(expRes.expenses);
      if (compRes?.company) setCompany(compRes.company);
      if (setRes?.settings) {
        setSettings({
          theme: setRes.settings.theme || 'light',
          sidebarStyle: setRes.settings.sidebarStyle || 'navy',
          tableDensity: setRes.settings.tableDensity || 'comfortable',
          notifications: {
            ...DEFAULT_SETTINGS.notifications,
            ...(setRes.settings.notifications || {}),
          },
        });
      }
      if (Array.isArray(notifRes?.notifications)) setNotifications(notifRes.notifications);
      setBackendConnected(true);
      return true;
    } catch {
      setBackendConnected(false);
      return false;
    }
  }, []);

  useEffect(() => {
    const token = getAuthToken();
    if (token && token !== 'offline-demo') {
      hydrateFromBackend().then((ok) => {
        if (!ok) {
          setAuthToken('');
          setIsAuthenticated(false);
        }
      });
    }
  }, [hydrateFromBackend]);

  // Keep LocalStorage synced as an offline cache
  useEffect(() => {
    const ok = saveToStorage(STORAGE_KEYS.expenses, expenses);
    if (!ok) {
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

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.auth, isAuthenticated);
  }, [isAuthenticated]);

  const navigateTo = useCallback(
    (page, options = {}) => {
      let targetPage = page;
      if (targetPage === 'expenses' && role === ROLES.EMPLOYEE) {
        targetPage = 'myExpenses';
      }
      if (options.filterPreset) {
        setExpenseFilterPreset({ ...options.filterPreset, _ts: Date.now() });
      }
      const targetPath = PAGE_ROUTES[targetPage] || '/dashboard';
      navigate(targetPath);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [navigate, role]
  );

  const login = useCallback(
    async (email, password) => {
      setAuthLoading(true);
      try {
        const res = await api.auth.login(email, password);
        setAuthToken(res.token);
        await hydrateFromBackend(res.user);
        setIsAuthenticated(true);
        addToast({
          type: 'success',
          title: `Welcome back, ${res.user.name.split(' ')[0]}`,
          message: `Signed in as ${res.user.role}.`,
        });
        navigate('/dashboard');
        return { ok: true };
      } catch (err) {
        const name = email
          .split('@')[0]
          .split(/[._-]/)
          .filter(Boolean)
          .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
          .join(' ') || 'Demo User';
        setProfile((prev) => ({
          ...prev,
          name,
          email,
        }));
        setAuthToken('offline-demo');
        setBackendConnected(false);
        setIsAuthenticated(true);
        addToast({
          type: 'info',
          title: `Offline Sign-in (${role})`,
          message: 'Backend unavailable — using local browser storage.',
        });
        navigate('/dashboard');
        return { ok: true };
      } finally {
        setAuthLoading(false);
      }
    },
    [addToast, hydrateFromBackend, navigate, role]
  );

  const register = useCallback(
    async (payload) => {
      setAuthLoading(true);
      try {
        const res = await api.auth.register(payload);
        setAuthToken(res.token);
        await hydrateFromBackend(res.user);
        setIsAuthenticated(true);
        addToast({
          type: 'success',
          title: 'Account Created',
          message: `Welcome to FinLedger, ${res.user.name.split(' ')[0]}!`,
        });
        navigate('/dashboard');
        return { ok: true };
      } catch (err) {
        setProfile((prev) => ({
          ...prev,
          name: payload.name,
          email: payload.email,
          title: payload.title || prev.title,
          department: payload.departmentName || payload.department || prev.department,
        }));
        setRole(payload.role === ROLES.MANAGER ? ROLES.MANAGER : ROLES.EMPLOYEE);
        setAuthToken('offline-demo');
        setBackendConnected(false);
        setIsAuthenticated(true);
        addToast({
          type: 'success',
          title: 'Account Created Locally',
          message: `Welcome to FinLedger, ${payload.name.split(' ')[0]}!`,
        });
        navigate('/dashboard');
        return { ok: true };
      } finally {
        setAuthLoading(false);
      }
    },
    [addToast, hydrateFromBackend, navigate]
  );

  const demoLogin = useCallback(
    async (targetRole = ROLES.MANAGER) => {
      setAuthLoading(true);
      try {
        const res = await api.auth.demoLogin();
        setAuthToken(res.token);
        if (targetRole !== res.user.role) {
          const switched = await api.auth.switchRole(targetRole);
          setAuthToken(switched.token);
          await hydrateFromBackend(switched.user);
        } else {
          await hydrateFromBackend(res.user);
        }
        setIsAuthenticated(true);
        addToast({
          type: 'success',
          title: `Demo ${targetRole} Session`,
          message: `Signed in as ${targetRole}.`,
        });
        navigate('/dashboard');
      } catch {
        // Offline demo fallback
        setRole(targetRole);
        setAuthToken('offline-demo');
        setIsAuthenticated(true);
        setBackendConnected(false);
        addToast({
          type: 'info',
          title: `Offline Demo (${targetRole})`,
          message: 'Backend unavailable — running with local browser storage.',
        });
        navigate('/dashboard');
      } finally {
        setAuthLoading(false);
      }
    },
    [addToast, hydrateFromBackend, navigate]
  );

  const logout = useCallback(() => {
    setAuthToken('');
    setIsAuthenticated(false);
    setSelectedExpenseId(null);
    addToast({
      type: 'info',
      title: 'Signed Out',
      message: 'You have been logged out of FinLedger.',
    });
    navigate('/login');
  }, [addToast, navigate]);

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
    async (payload) => {
      try {
        if (backendConnected) {
          const { expense } = await api.expenses.create(payload);
          setExpenses((prev) => [expense, ...prev]);
          const notifRes = await api.notifications.list().catch(() => null);
          if (notifRes?.notifications) setNotifications(notifRes.notifications);
          addToast({
            type: 'success',
            title: 'Expense Submitted Successfully',
            message: `${expense.id} has been saved and queued for manager approval.`,
          });
          return expense;
        }
      } catch (err) {
        addToast({ type: 'error', title: 'Submission Failed', message: err.message });
        return null;
      }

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
    [addToast, backendConnected, expenses, profile.email, profile.name, pushNotification]
  );

  const approveExpense = useCallback(
    async (expenseId) => {
      const target = expenses.find((e) => e.id === expenseId);
      if (!target) return;

      if (backendConnected) {
        try {
          const { expense } = await api.expenses.approve(expenseId);
          setExpenses((prev) => prev.map((e) => (e.id === expenseId ? expense : e)));
          const notifRes = await api.notifications.list().catch(() => null);
          if (notifRes?.notifications) setNotifications(notifRes.notifications);
          addToast({
            type: 'success',
            title: 'Expense Approved',
            message: `${expenseId} (${formatINR(target.amount)}) has been approved and saved.`,
          });
          return;
        } catch (err) {
          addToast({ type: 'error', title: 'Approval Failed', message: err.message });
          return;
        }
      }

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
    [addToast, backendConnected, expenses, profile.name, pushNotification, role, settings.notifications]
  );

  const rejectExpense = useCallback(
    async (expenseId, reason) => {
      const target = expenses.find((e) => e.id === expenseId);
      if (!target) return;

      const cleanReason = String(reason || '').trim() || 'Rejected by reviewer.';

      if (backendConnected) {
        try {
          const { expense } = await api.expenses.reject(expenseId, cleanReason);
          setExpenses((prev) => prev.map((e) => (e.id === expenseId ? expense : e)));
          const notifRes = await api.notifications.list().catch(() => null);
          if (notifRes?.notifications) setNotifications(notifRes.notifications);
          addToast({
            type: 'warning',
            title: 'Expense Rejected',
            message: `${expenseId} has been marked Rejected with the saved reason.`,
          });
          return;
        } catch (err) {
          addToast({ type: 'error', title: 'Rejection Failed', message: err.message });
          return;
        }
      }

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
    [addToast, backendConnected, expenses, profile.name, pushNotification, role, settings.notifications]
  );

  const deleteExpense = useCallback(
    async (expenseId) => {
      if (backendConnected) {
        try {
          await api.expenses.remove(expenseId);
        } catch (err) {
          addToast({ type: 'error', title: 'Delete Failed', message: err.message });
          return;
        }
      }
      setExpenses((prev) => prev.filter((e) => e.id !== expenseId));
      if (selectedExpenseId === expenseId) setSelectedExpenseId(null);
      addToast({
        type: 'info',
        title: 'Expense Removed',
        message: `${expenseId} was deleted from your records.`,
      });
    },
    [addToast, backendConnected, selectedExpenseId]
  );

  const markAllNotificationsRead = useCallback(async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    if (backendConnected) {
      await api.notifications.markAllRead().catch(() => {});
    }
  }, [backendConnected]);

  const markNotificationRead = useCallback(
    async (id) => {
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
      if (backendConnected) {
        await api.notifications.markRead(id).catch(() => {});
      }
    },
    [backendConnected]
  );

  const updateProfile = useCallback(
    async (updates) => {
      if (backendConnected) {
        try {
          const { profile: saved } = await api.settings.updateProfile(updates);
          setProfile(saved);
          addToast({
            type: 'success',
            title: 'Profile Updated',
            message: 'Your user profile preferences have been saved.',
          });
          return;
        } catch (err) {
          addToast({ type: 'error', title: 'Update Failed', message: err.message });
          return;
        }
      }
      setProfile((prev) => ({ ...prev, ...updates }));
      addToast({
        type: 'success',
        title: 'Profile Updated',
        message: 'Your user profile preferences have been saved.',
      });
    },
    [addToast, backendConnected]
  );

  const updateCompany = useCallback(
    async (updates) => {
      if (backendConnected) {
        try {
          const { company: saved } = await api.company.update(updates);
          setCompany(saved);
          addToast({
            type: 'success',
            title: 'Company Settings Saved',
            message: 'Company information and department budgets updated.',
          });
          return;
        } catch (err) {
          addToast({ type: 'error', title: 'Update Failed', message: err.message });
          return;
        }
      }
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
    [addToast, backendConnected]
  );

  const updateSettings = useCallback(
    async (updates, showToast = true) => {
      setSettings((prev) => ({
        ...prev,
        ...updates,
        notifications: updates.notifications
          ? { ...prev.notifications, ...updates.notifications }
          : prev.notifications,
      }));
      if (backendConnected) {
        await api.settings.update(updates).catch(() => {});
      }
      if (showToast) {
        addToast({
          type: 'success',
          title: 'Preferences Saved',
          message: 'Your workspace preferences have been applied.',
        });
      }
    },
    [addToast, backendConnected]
  );

  const switchRole = useCallback(
    async (nextRole) => {
      if (nextRole !== ROLES.EMPLOYEE && nextRole !== ROLES.MANAGER) return;
      if (backendConnected) {
        try {
          const res = await api.auth.switchRole(nextRole);
          setAuthToken(res.token);
        } catch {
          // ignore if offline
        }
      }
      setRole(nextRole);
      if (
        nextRole === ROLES.EMPLOYEE &&
        ['/all-expenses', '/approval-queue', '/departments'].includes(location.pathname)
      ) {
        navigate('/dashboard');
      } else if (nextRole === ROLES.MANAGER && location.pathname === '/my-expenses') {
        navigate('/all-expenses');
      }
      addToast({
        type: 'info',
        title: `Switched to ${nextRole} Mode`,
        message:
          nextRole === ROLES.MANAGER
            ? 'You now have Manager access to All Expenses, Approval Queue, and Departments.'
            : 'Viewing as Employee. You now see only your own expenses and reports.',
      });
    },
    [addToast, backendConnected, location.pathname, navigate]
  );

  const resetDemoData = useCallback(async () => {
    if (backendConnected) {
      try {
        await api.seed.reset();
        const demo = await api.auth.demoLogin();
        setAuthToken(demo.token);
        await hydrateFromBackend(demo.user);
        addToast({
          type: 'success',
          title: 'Demo Data Restored',
          message: 'MongoDB sample vendor expenses, budgets, and settings have been reset.',
        });
        return;
      } catch (err) {
        addToast({ type: 'error', title: 'Reset Failed', message: err.message });
        return;
      }
    }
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
  }, [addToast, backendConnected, hydrateFromBackend]);

  // Role-scoped expenses: Employee sees only their own; Manager sees all
  const visibleExpenses = useMemo(() => {
    if (role === ROLES.MANAGER) return expenses;
    const myEmail = (profile.email || '').toLowerCase().trim();
    const myName = (profile.name || '').toLowerCase().trim();
    return expenses.filter(
      (e) =>
        (myEmail && (e.employeeEmail || '').toLowerCase().trim() === myEmail) ||
        (myName && (e.employee || '').toLowerCase().trim() === myName)
    );
  }, [expenses, profile.email, profile.name, role]);

  const computeStats = useCallback(
    (list) => {
      const totalAmount = list.reduce((sum, e) => sum + Number(e.amount || 0), 0);
      const pendingList = list.filter((e) => e.status === 'Pending');
      const approvedList = list.filter((e) => e.status === 'Approved');
      const rejectedList = list.filter((e) => e.status === 'Rejected');

      return {
        totalCount: list.length,
        totalAmount,
        pendingCount: pendingList.length,
        pendingAmount: pendingList.reduce((sum, e) => sum + Number(e.amount || 0), 0),
        approvedCount: approvedList.length,
        approvedAmount: approvedList.reduce((sum, e) => sum + Number(e.amount || 0), 0),
        rejectedCount: rejectedList.length,
        rejectedAmount: rejectedList.reduce((sum, e) => sum + Number(e.amount || 0), 0),
        unreadNotifications: notifications.filter((n) => !n.read).length,
      };
    },
    [notifications]
  );

  const stats = useMemo(() => computeStats(expenses), [computeStats, expenses]);
  const visibleStats = useMemo(
    () => computeStats(visibleExpenses),
    [computeStats, visibleExpenses]
  );

  const selectedExpense = useMemo(
    () => expenses.find((e) => e.id === selectedExpenseId) || null,
    [expenses, selectedExpenseId]
  );

  const value = useMemo(
    () => ({
      isAuthenticated,
      authLoading,
      login,
      register,
      demoLogin,
      logout,
      expenses,
      visibleExpenses,
      profile,
      company,
      settings,
      role,
      notifications,
      stats,
      visibleStats,
      backendConnected,
      activePage,
      globalSearch,
      expenseFilterPreset,
      selectedExpense,
      toasts,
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
      isAuthenticated,
      authLoading,
      login,
      register,
      demoLogin,
      logout,
      expenses,
      visibleExpenses,
      profile,
      company,
      settings,
      role,
      notifications,
      stats,
      visibleStats,
      backendConnected,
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
