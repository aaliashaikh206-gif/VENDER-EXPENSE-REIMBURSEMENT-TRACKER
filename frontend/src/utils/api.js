const API_BASE = import.meta.env.VITE_API_URL || '';
const TOKEN_KEY = 'vert_jwt_token';

export function getAuthToken() {
  return window.localStorage.getItem(TOKEN_KEY) || '';
}

export function setAuthToken(token) {
  if (token) {
    window.localStorage.setItem(TOKEN_KEY, token);
  } else {
    window.localStorage.removeItem(TOKEN_KEY);
  }
}

async function request(path, options = {}) {
  if (!API_BASE) {
    if (import.meta.env.DEV) {
      throw new Error('Backend unavailable. Set VITE_API_URL to your backend API URL.');
    }
    throw new Error('Backend service is not configured. Please contact the administrator.');
  }

  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  auth: {
    demoLogin: () => request('/auth/demo-login', { method: 'POST' }),
    forgotPassword: (email) =>
      request('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      }),
    resetPassword: (token, password) =>
      request('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, password }),
      }),
    login: (email, password) =>
      request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
    register: (payload) =>
      request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
    me: () => request('/auth/me'),
    switchRole: (role) =>
      request('/auth/role', { method: 'PATCH', body: JSON.stringify({ role }) }),
  },
  expenses: {
    list: () => request('/expenses'),
    create: (payload) =>
      request('/expenses', { method: 'POST', body: JSON.stringify(payload) }),
    approve: (id) => request(`/expenses/${encodeURIComponent(id)}/approve`, { method: 'PATCH' }),
    reject: (id, reason) =>
      request(`/expenses/${encodeURIComponent(id)}/reject`, {
        method: 'PATCH',
        body: JSON.stringify({ reason }),
      }),
    remove: (id) => request(`/expenses/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  },
  company: {
    get: () => request('/company'),
    update: (updates) =>
      request('/company', { method: 'PATCH', body: JSON.stringify(updates) }),
  },
  settings: {
    get: () => request('/settings'),
    update: (updates) =>
      request('/settings', { method: 'PATCH', body: JSON.stringify(updates) }),
    updateProfile: (updates) =>
      request('/settings/profile', { method: 'PATCH', body: JSON.stringify(updates) }),
  },
  notifications: {
    list: () => request('/notifications'),
    markAllRead: () => request('/notifications/read-all', { method: 'PATCH' }),
    markRead: (id) =>
      request(`/notifications/${encodeURIComponent(id)}/read`, { method: 'PATCH' }),
  },
  seed: {
    reset: () => request('/seed/reset', { method: 'POST' }),
  },
  admin: {
    overview: () => request('/admin/overview'),
    users: (params = {}) => {
      const query = new URLSearchParams(
        Object.entries(params).filter(([, value]) => value !== '' && value !== undefined)
      ).toString();
      return request(`/admin/users${query ? `?${query}` : ''}`);
    },
    updateUser: (id, payload) =>
      request(`/admin/users/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }),
    expenses: (params = {}) => {
      const query = new URLSearchParams(
        Object.entries(params).filter(([, value]) => value !== '' && value !== undefined)
      ).toString();
      return request(`/admin/expenses${query ? `?${query}` : ''}`);
    },
    activity: () => request('/admin/activity'),
  },
};
