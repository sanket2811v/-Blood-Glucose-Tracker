import apiClient from './api.js';

export async function createReading(payload) {
  const { data } = await apiClient.post('/readings', payload);
  return data;
}

export async function getReadings(params = {}, signal) {
  const cleanParams = {};
  if (params.date) cleanParams.date = params.date;
  if (params.startDate) cleanParams.startDate = params.startDate;
  if (params.endDate) cleanParams.endDate = params.endDate;
  if (params.slot) cleanParams.slot = params.slot;

  const { data } = await apiClient.get('/readings', {
    params: cleanParams,
    signal,
  });
  return data;
}

export async function getReadingById(id) {
  const { data } = await apiClient.get(`/readings/${id}`);
  return data;
}

export async function updateReading(id, payload) {
  const { data } = await apiClient.put(`/readings/${id}`, payload);
  return data;
}

export async function deleteReading(id) {
  const { data } = await apiClient.delete(`/readings/${id}`);
  return data;
}
