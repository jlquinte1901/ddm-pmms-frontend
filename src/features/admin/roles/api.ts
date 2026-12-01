import { apiClient } from '@/shared/api/client'
import type { Role } from '@/shared/types/api'

export type CreateRolePayload = {
  name: string
  permissions?: number[]
}

export type UpdateRolePayload = {
  name: string
}

export async function fetchRole(
  roleId: number,
  signal?: AbortSignal,
): Promise<Role> {
  const { data } = await apiClient.get<{ data: Role }>(`/roles/${roleId}`, {
    signal,
  })

  return data.data
}

export async function createRole(
  payload: CreateRolePayload,
): Promise<Role> {
  const { data } = await apiClient.post<{ data: Role }>('/roles', payload)

  return data.data
}

export async function updateRole(
  roleId: number,
  payload: UpdateRolePayload,
): Promise<Role> {
  const { data } = await apiClient.put<{ data: Role }>(
    `/roles/${roleId}`,
    payload,
  )

  return data.data
}

export async function deleteRole(roleId: number): Promise<void> {
  await apiClient.delete(`/roles/${roleId}`)
}

export async function syncRolePermissions(
  roleId: number,
  permissionIds: number[],
): Promise<Role> {
  const { data } = await apiClient.put<{ data: Role }>(
    `/roles/${roleId}/permissions`,
    { permissions: permissionIds },
  )

  return data.data
}
