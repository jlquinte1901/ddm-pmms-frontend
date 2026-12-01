import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import {
  activateUser,
  createUser,
  deactivateUser,
  deleteUser,
  fetchPermissionsCatalog,
  fetchRoles,
  fetchUser,
  fetchUsers,
  restoreUser,
  syncUserPermissions,
  updateUser,
} from './api'
import type {
  CreateUserPayload,
  UpdateUserPayload,
  UserListParams,
} from './types'

export const userKeys = {
  all: ['admin', 'users'] as const,
  list: (params: UserListParams) =>
    [...userKeys.all, 'list', params] as const,
  detail: (userId: number) => [...userKeys.all, 'detail', userId] as const,
  roles: ['admin', 'roles'] as const,
  permissions: ['admin', 'permissions'] as const,
}

function useInvalidateUsers() {
  const queryClient = useQueryClient()

  return () => {
    void queryClient.invalidateQueries({ queryKey: userKeys.all })
    void queryClient.invalidateQueries({ queryKey: userKeys.roles })
    void queryClient.invalidateQueries({ queryKey: ['auth'] })
  }
}

export function useUsers(params: UserListParams) {
  return useQuery({
    queryKey: userKeys.list(params),
    queryFn: ({ signal }) => fetchUsers(params, signal),
    staleTime: 30_000,
    placeholderData: (previous) => previous,
  })
}

export function useUser(userId: number, enabled = true) {
  return useQuery({
    queryKey: userKeys.detail(userId),
    queryFn: ({ signal }) => fetchUser(userId, signal),
    enabled: enabled && Number.isInteger(userId) && userId > 0,
  })
}

export function useRoles() {
  return useQuery({
    queryKey: userKeys.roles,
    queryFn: ({ signal }) => fetchRoles(signal),
    staleTime: 5 * 60_000,
  })
}

export function usePermissionsCatalog(enabled = true) {
  return useQuery({
    queryKey: userKeys.permissions,
    queryFn: ({ signal }) => fetchPermissionsCatalog(signal),
    enabled,
    staleTime: 5 * 60_000,
  })
}

export function useCreateUser() {
  const invalidate = useInvalidateUsers()

  return useMutation({
    mutationFn: (payload: CreateUserPayload) => createUser(payload),
    onSuccess: invalidate,
  })
}

export function useUpdateUser() {
  const invalidate = useInvalidateUsers()

  return useMutation({
    mutationFn: ({
      userId,
      payload,
    }: {
      userId: number
      payload: UpdateUserPayload
    }) => updateUser(userId, payload),
    onSuccess: invalidate,
  })
}

export function useDeleteUser() {
  const invalidate = useInvalidateUsers()

  return useMutation({
    mutationFn: (userId: number) => deleteUser(userId),
    onSuccess: invalidate,
  })
}

export function useActivateUser() {
  const invalidate = useInvalidateUsers()

  return useMutation({
    mutationFn: (userId: number) => activateUser(userId),
    onSuccess: invalidate,
  })
}

export function useDeactivateUser() {
  const invalidate = useInvalidateUsers()

  return useMutation({
    mutationFn: (userId: number) => deactivateUser(userId),
    onSuccess: invalidate,
  })
}

export function useRestoreUser() {
  const invalidate = useInvalidateUsers()

  return useMutation({
    mutationFn: (userId: number) => restoreUser(userId),
    onSuccess: invalidate,
  })
}

export function useSyncUserPermissions() {
  const invalidate = useInvalidateUsers()

  return useMutation({
    mutationFn: ({
      userId,
      permissionIds,
    }: {
      userId: number
      permissionIds: number[]
    }) => syncUserPermissions(userId, permissionIds),
    onSuccess: invalidate,
  })
}
