import type { PaginatedUsers, User } from '@/types/user';
import { request } from './api-client';

export interface UpdateUserPayload {
  name?: string;
  email?: string;
}

export function listUsers(
  { page, limit }: { page: number; limit: number },
  signal?: AbortSignal,
): Promise<PaginatedUsers> {
  return request<PaginatedUsers>(`/users?page=${page}&limit=${limit}`, { signal });
}

export function getUser(id: string, signal?: AbortSignal): Promise<User> {
  return request<User>(`/users/${id}`, { signal });
}

export function updateUser(id: string, payload: UpdateUserPayload): Promise<User> {
  return request<User>(`/users/${id}`, { method: 'PATCH', body: payload });
}

export function deleteUser(id: string): Promise<void> {
  return request<void>(`/users/${id}`, { method: 'DELETE' });
}
