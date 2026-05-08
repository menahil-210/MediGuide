import { apiClient } from './apiClient';

function persistSession(data) {
  localStorage.setItem('mediguide-access-token', data.accessToken);
  localStorage.setItem('mediguide-refresh-token', data.refreshToken);
  localStorage.setItem('mediguide-user', JSON.stringify(data.user));
}

export function clearSession() {
  localStorage.removeItem('mediguide-access-token');
  localStorage.removeItem('mediguide-refresh-token');
  localStorage.removeItem('mediguide-user');
}

export function getStoredSession() {
  const user = localStorage.getItem('mediguide-user');

  return {
    user: user ? JSON.parse(user) : null,
    accessToken: localStorage.getItem('mediguide-access-token'),
    refreshToken: localStorage.getItem('mediguide-refresh-token'),
  };
}

export async function registerUser(payload) {
  const { data } = await apiClient.post('/auth/register', payload);
  persistSession(data.data);
  return data.data;
}

export async function loginUser(payload) {
  const { data } = await apiClient.post('/auth/login', payload);
  persistSession(data.data);
  return data.data;
}

export async function fetchCurrentUser() {
  const { data } = await apiClient.get('/auth/me');
  localStorage.setItem('mediguide-user', JSON.stringify(data.data.user));
  return data.data.user;
}

export async function saveHealthProfile(payload) {
  const { data } = await apiClient.patch('/auth/profile', payload);
  localStorage.setItem('mediguide-user', JSON.stringify(data.data.user));
  return data.data.user;
}
