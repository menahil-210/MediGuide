import { apiClient } from './apiClient';

export async function getApiHealth() {
  const { data } = await apiClient.get('/health');
  return data;
}
