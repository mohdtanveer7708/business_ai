const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

export function getAdminToken() {
  return localStorage.getItem('mkh_admin_token') || '';
}

export function setAdminToken(token) {
  if (token) {
    localStorage.setItem('mkh_admin_token', token);
  } else {
    localStorage.removeItem('mkh_admin_token');
  }
}

export async function apiRequest(path, options = {}) {
  const token = getAdminToken();
  const headers = { ...(options.headers || {}) };

  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}
