const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const API_ORIGIN = API.replace(/\/api\/?$/, '');
export const imageUrl = value => !value ? '' : value.startsWith('http') ? value : `${API_ORIGIN}${value}`;
export async function request(path, options = {}) {
  const token = localStorage.getItem('velora_token');
  const headers = { ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }), ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers };
  const response = await fetch(`${API}${path}`, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'Request failed.');
  return data;
}
export function setSession(data) { localStorage.setItem('velora_token', data.token); localStorage.setItem('velora_user', JSON.stringify(data.user)); }
export function getUser() { try { return JSON.parse(localStorage.getItem('velora_user')); } catch { return null; } }
export function clearSession() { localStorage.removeItem('velora_token'); localStorage.removeItem('velora_user'); }
