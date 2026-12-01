import { apiClient } from '@/shared/api/client'
import type {
  Paginated,
  Permission,
  Role,
} from '@/shared/types/api'
import type {
  AdminUser,
  CreateUserPayload,
  UpdateUserPayload,
  UserListParams,
} from './types'

export async function fetchUsers(
  params: UserListParams,
  signal?: AbortSignal,
): Promise<Paginated<AdminUser>> {
  const { data } = await apiClient.get<Paginated<AdminUser>>('/users', {
    params,
    signal,
  })

  return data
}

export async function fetchUser(
  userId: number,
  signal?: AbortSignal,
): Promise<AdminUser> {
  const { data } = await apiClient.get<{ data: AdminUser }>(
    `/users/${userId}`,
    { signal },
  )

  return data.data
}

export async function fetchRoles(
  signal?: AbortSignal,
): Promise<Paginated<Role>> {
  const { data } = await apiClient.get<Paginated<Role>>('/roles', {
    params: { per_page: 100 },
    signal,
  })

  return data
}

export async function fetchPermissionsCatalog(
  signal?: AbortSignal,
): Promise<Paginated<Permission>> {
  const { data } = await apiClient.get<Paginated<Permission>>('/permissions', {
    params: { per_page: 100 },
    signal,
  })

  return data
}

export async function createUser(
  payload: CreateUserPayload,
): Promise<AdminUser> {
  const { data } = await apiClient.post<{ data: AdminUser }>('/users', payload)

  return data.data
}

export async function updateUser(
  userId: number,
  payload: UpdateUserPayload,
): Promise<AdminUser> {
  const { data } = await apiClient.put<{ data: AdminUser }>(
    `/users/${userId}`,
    payload,
  )

  return data.data
}

export async function deleteUser(userId: number): Promise<void> {
  await apiClient.delete(`/users/${userId}`)
}

export async function activateUser(userId: number): Promise<AdminUser> {
  const { data } = await apiClient.post<{ data: AdminUser }>(
    `/users/${userId}/activate`,
  )

  return data.data
}

export async function deactivateUser(userId: number): Promise<AdminUser> {
  const { data } = await apiClient.post<{ data: AdminUser }>(
    `/users/${userId}/deactivate`,
  )

  return data.data
}

export async function restoreUser(userId: number): Promise<AdminUser> {
  const { data } = await apiClient.post<{ data: AdminUser }>(
    `/users/${userId}/restore`,
  )

  return data.data
}

export async function syncUserPermissions(
  userId: number,
  permissionIds: number[],
): Promise<AdminUser> {
  const { data } = await apiClient.put<{ data: AdminUser }>(
    `/users/${userId}/permissions`,
    { permissions: permissionIds },
  )

  return data.data
}
