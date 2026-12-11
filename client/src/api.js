// Запросы к серверу через fetch.
// Адрес сервера задаётся переменной окружения VITE_API_URL
// (на Vercel/Netlify — в настройках проекта), локально — http://localhost:3000.
const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '');

async function request(path, { method = 'GET', body } = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Ошибка сервера (${res.status})`);
  return data;
}

// Имя пользователя передаётся в URL: ?user=имя
const q = (user) => `user=${encodeURIComponent(user)}`;

export const api = {
  register: (username, password) => request('/api/register', { method: 'POST', body: { username, password } }),
  login: (username, password) => request('/api/login', { method: 'POST', body: { username, password } }),
  getTasks: (user) => request(`/api/tasks?${q(user)}`),
  addTask: (user, title) => request(`/api/tasks?${q(user)}`, { method: 'POST', body: { title } }),
  toggleTask: (user, id, completed) => request(`/api/tasks/${id}?${q(user)}`, { method: 'PUT', body: { completed } }),
  deleteTask: (user, id) => request(`/api/tasks/${id}?${q(user)}`, { method: 'DELETE' }),
};
