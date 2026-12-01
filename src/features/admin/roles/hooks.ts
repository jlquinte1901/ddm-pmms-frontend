import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import {
  createRole,
  deleteRole,
  fetchRole,
  syncRolePermissions,
  updateRole,
  type CreateRolePayload,
  type UpdateRolePayload,
} from './api'

export const roleKeys = {
  all: ['admin', 'roles'] as const,
  detail: (roleId: number) => [...roleKeys.all, 'detail', roleId] as const,
}

function useInvalidateRoles() {
  const queryClient = useQueryClient()

  return () => {
    void queryClient.invalidateQueries({ queryKey: roleKeys.all })
    void queryClient.invalidateQueries({ queryKey: ['admin', 'users'] })
    void queryClient.invalidateQueries({ queryKey: ['auth'] })
  }
}

export function useRole(roleId: number, enabled = true) {
  return useQuery({
    queryKey: roleKeys.detail(roleId),
    queryFn: ({ signal }) => fetchRole(roleId, signal),
    enabled: enabled && Number.isInteger(roleId) && roleId > 0,
  })
}

export function useCreateRole() {
  const invalidate = useInvalidateRoles()

  return useMutation({
    mutationFn: (payload: CreateRolePayload) => createRole(payload),
    onSuccess: invalidate,
  })
}

export function useUpdateRole() {
  const invalidate = useInvalidateRoles()

  return useMutation({
    mutationFn: ({
      roleId,
      payload,
    }: {
      roleId: number
      payload: UpdateRolePayload
    }) => updateRole(roleId, payload),
    onSuccess: invalidate,
  })
}

export function useDeleteRole() {
  const invalidate = useInvalidateRoles()

  return useMutation({
    mutationFn: (roleId: number) => deleteRole(roleId),
    onSuccess: invalidate,
  })
}

export function useSyncRolePermissions() {
  const invalidate = useInvalidateRoles()

  return useMutation({
    mutationFn: ({
      roleId,
      permissionIds,
    }: {
      roleId: number
      permissionIds: number[]
    }) => syncRolePermissions(roleId, permissionIds),
    onSuccess: invalidate,
  })
}
