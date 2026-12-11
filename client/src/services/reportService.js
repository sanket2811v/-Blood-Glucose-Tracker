import apiClient from './api.js';

export async function getDailyReport(date, signal) {
  const { data } = await apiClient.get('/reports/daily', {
    params: { date },
    signal,
  });
  return data;
}

export async function getMonthToDateReport(date, signal) {
  const { data } = await apiClient.get('/reports/month-to-date', {
    params: { date },
    signal,
  });
  return data;
}

export async function getPreviousMonthReport(signal) {
  const { data } = await apiClient.get('/reports/previous-month', {
    signal,
  });
  return data;
}
