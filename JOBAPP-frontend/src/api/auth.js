import { authHeaders } from './session';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function request(path, { headers, ...options } = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...headers },
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || `Request failed with status ${response.status}`);
  }

  return data;
}

// POST /api/auth/register
export function register({ name, email, password }) {
  return request('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  });
}

// POST /api/auth/login
export function login({ email, password }) {
  return request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

// POST /api/auth/demo — one-click Alex Johnson login.
export function demoLogin() {
  return request('/auth/demo', { method: 'POST' });
}

// GET /api/auth/me — used to restore the session on page load.
export async function getCurrentUser() {
  const data = await request('/auth/me', { headers: authHeaders() });
  return data.user;
}
