import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const login = async (username, password) => {
  const response = await api.post('/auth/login', { username, password });
  if (response.data.token) {
    localStorage.setItem('token', response.data.token);
  }
  return response.data;
};

export const logout = () => {
  localStorage.removeItem('token');
};

export const getClients = async () => {
  const response = await api.get('/dashboard/clients');
  return response.data;
};

export const getKeystrokes = async (clientId, limit = 100) => {
  const response = await api.get(`/dashboard/keystrokes/${clientId}?limit=${limit}`);
  return response.data;
};

export const getAnalytics = async (clientId) => {
  const response = await api.get(`/dashboard/analytics/${clientId}`);
  return response.data;
};