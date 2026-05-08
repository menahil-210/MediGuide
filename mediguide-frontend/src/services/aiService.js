import { apiClient } from './apiClient';

export async function checkSymptoms(symptoms) {
  const { data } = await apiClient.post('/ai/symptoms', { symptoms });
  return data.data;
}

export async function generateRecommendations(medicines) {
  const { data } = await apiClient.post('/ai/recommendations', { medicines });
  return data.data;
}
