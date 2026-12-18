const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');
const TOKEN_KEY = 'mini_crm_token';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

let unauthorizedHandler = null;
export function onUnauthorized(handler) {
  unauthorizedHandler = handler;
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    if (response.status === 401 && unauthorizedHandler && !path.startsWith('/auth/login')) {
      unauthorizedHandler();
    }
    const message = payload?.message || `Request failed (${response.status})`;
    const error = new Error(message);
    error.status = response.status;
    error.errors = payload?.errors;
    throw error;
  }

  return payload;
}

export const authApi = {
  health: () => request('/health'),
  login: (credentials) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }),
  register: (data) =>
    request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  me: () => request('/auth/me'),
};

export const candidatesApi = {
  list: ({ search = '', status = 'All' } = {}) => {
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (status && status !== 'All') params.set('status', status);
    const qs = params.toString();
    return request(`/candidates${qs ? `?${qs}` : ''}`);
  },
  create: (candidate) =>
    request('/candidates', {
      method: 'POST',
      body: JSON.stringify(candidate),
    }),
  update: (id, updates) =>
    request(`/candidates/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    }),
  remove: (id) =>
    request(`/candidates/${id}`, {
      method: 'DELETE',
    }),
};
