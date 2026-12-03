import type { PaginatedResult, PaginationParams } from '@/types/api'
import type { CreateRoleRequest, Role, UpdateRoleRequest } from '@/types/role'
import { apiRequest, apiRequestPaginated } from './http'
import { buildQuery } from './query'

export function listRoles(params?: PaginationParams): Promise<PaginatedResult<Role>> {
  const query = buildQuery({ page: params?.page ?? 1, limit: params?.limit ?? 10 })
  return apiRequestPaginated<Role>(`/roles${query}`, {
    method: 'GET',
  })
}

export function getRole(id: string): Promise<Role> {
  return apiRequest<Role>(`/roles/${encodeURIComponent(id)}`, {
    method: 'GET',
  })
}

export function createRole(body: CreateRoleRequest): Promise<Role> {
  return apiRequest<Role>('/roles', {
    method: 'POST',
    body,
  })
}

export function updateRole(id: string, body: UpdateRoleRequest): Promise<Role> {
  return apiRequest<Role>(`/roles/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body,
  })
}

export function deleteRole(id: string): Promise<null> {
  return apiRequest<null>(`/roles/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
}
