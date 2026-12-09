import type { PaginatedResult, PaginationParams } from '@/types/api'
import type { CreateUserRequest, UpdateUserRequest, User } from '@/types/user'
import { apiRequest, apiRequestPaginated } from './http'
import { buildQuery } from './query'

export function listUsers(params?: PaginationParams): Promise<PaginatedResult<User>> {
  const query = buildQuery({ page: params?.page ?? 1, limit: params?.limit ?? 10 })
  return apiRequestPaginated<User>(`/users${query}`, {
    method: 'GET',
  })
}

export function getUser(id: string): Promise<User> {
  return apiRequest<User>(`/users/${encodeURIComponent(id)}`, {
    method: 'GET',
  })
}

export function createUser(body: CreateUserRequest): Promise<User> {
  return apiRequest<User>('/users', {
    method: 'POST',
    body,
  })
}

export function updateUser(id: string, body: UpdateUserRequest): Promise<User> {
  return apiRequest<User>(`/users/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body,
  })
}

export function deleteUser(id: string): Promise<null> {
  return apiRequest<null>(`/users/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
}
