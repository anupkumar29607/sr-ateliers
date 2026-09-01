const API = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

export async function api(path, options = {}) {
  const token = localStorage.getItem('srToken');
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API}${path}`, { ...options, headers });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = { message: text }; }
  if (!res.ok) throw new Error(data?.message || `Request failed: ${res.status}`);
  return data;
}

export function saveSession(token, user) {
  localStorage.setItem('srToken', token);
  localStorage.setItem('srUser', JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem('srToken');
  localStorage.removeItem('srUser');
}
