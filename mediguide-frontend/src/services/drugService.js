import { apiClient } from './apiClient';

export async function searchDrugs(query) {
  const { data } = await apiClient.get('/drugs/search', {
    params: { q: query },
  });
  return data.data.results;
}

export async function getDrugDetail(name) {
  const { data } = await apiClient.get(`/drugs/${encodeURIComponent(name)}`);
  return data.data;
}

export async function checkDrugInteractions(drugs) {
  const { data } = await apiClient.post('/drugs/interactions/check', { drugs });
  return data.data;
}
