import type { AuthResponse, SignupRequest, User } from '../types';
import { http } from './http';

export async function login(email: string, password: string) {
  const { data } = await http.post<AuthResponse>('/auth/login', { email, password });
  return data;
}

export async function signup(body: SignupRequest) {
  const { data } = await http.post<AuthResponse>('/auth/signup', body);
  return data;
}

export async function getCurrentUser() {
  const { data } = await http.get<{ user: User }>('/auth/me');
  return data.user;
}
