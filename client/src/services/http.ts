import axios from 'axios';
import { loadToken } from '../utils/token';

export const http = axios.create({ baseURL: '/api' });

http.interceptors.request.use((config) => {
  const token = loadToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
