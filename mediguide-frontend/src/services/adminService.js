import { apiClient } from './apiClient';

export async function fetchAdminAnalytics() {
  const { data } = await apiClient.get('/admin/analytics');
  return data.data;
}
