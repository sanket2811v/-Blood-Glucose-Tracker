import apiClient from './api.js';

export async function registerRequest({ name, email, password }) {
  const { data } = await apiClient.post('/auth/register', {
    name,
    email,
    password,
  });
  return data;
}

export async function loginRequest({ email, password }) {
  const { data } = await apiClient.post('/auth/login', {
    email,
    password,
  });
  return data;
}

export async function logoutRequest() {
  const { data } = await apiClient.post('/auth/logout');
  return data;
}

export async function getMeRequest() {
  const { data } = await apiClient.get('/auth/me');
  return data;
}
