import type { User } from '@/types/user';
import { request } from './api-client';

export interface RegisterValues {
  name: string;
  email: string;
  password: string;
}

export interface LoginValues {
  email: string;
  password: string;
}

export function register(values: RegisterValues): Promise<User> {
  return request<User>('/auth/register', { method: 'POST', body: values });
}

export function login(values: LoginValues): Promise<User> {
  return request<User>('/auth/login', { method: 'POST', body: values });
}

export function logout(): Promise<void> {
  return request<void>('/auth/logout', { method: 'POST' });
}

export function getMe(signal?: AbortSignal): Promise<User> {
  return request<User>('/auth/me', { signal });
}
