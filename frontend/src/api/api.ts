const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

let token = localStorage.getItem('token') || '';
export const setToken = (value: string) => {
  token = value;
  localStorage.setItem('token', value);
};

async function request(path: string, options: RequestInit = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(err.message || 'Request failed');
  }

  const ct = res.headers.get('content-type') || '';
  if (ct.includes('text/csv')) return res.text();
  return res.json();
}

export const api = {
  login: (email: string, password: string) => request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  getPatients: (q = '') => request(`/patients${q ? `?q=${encodeURIComponent(q)}` : ''}`),
  createPatient: (data: unknown) => request('/patients', { method: 'POST', body: JSON.stringify(data) }),
  getPatient: (id: string) => request(`/patients/${id}`),
  getDailyAppointments: (date = '') => request(`/appointments/daily${date ? `?date=${date}` : ''}`),
  createAppointment: (data: unknown) => request('/appointments', { method: 'POST', body: JSON.stringify(data) }),
  updateAppointment: (id: string, data: unknown) => request(`/appointments/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  checkIn: (id: string) => request(`/appointments/${id}/check-in`, { method: 'POST' }),
  checkOut: (id: string) => request(`/appointments/${id}/check-out`, { method: 'POST' }),
  createVisit: (data: unknown) => request('/visits', { method: 'POST', body: JSON.stringify(data) }),
  getUsers: () => request('/users'),
  createUser: (data: unknown) => request('/users', { method: 'POST', body: JSON.stringify(data) }),
  getAuditLogs: () => request('/audit-logs'),
  exportDailyCsv: (date = '') => request(`/appointments/daily/export${date ? `?date=${date}` : ''}`),
};
