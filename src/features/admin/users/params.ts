import type { UserListParams } from './types'

function positiveInteger(value: string | undefined): number | undefined {
  const parsed = Number.parseInt(value ?? '', 10)

  return Number.isInteger(parsed) && parsed > 0 ? parsed : undefined
}

/**
 * Converts raw URL filters into the validated user-list parameters.
 */
export function toUserListParams(
  filters: Record<string, string>,
  page: number,
  perPage: number,
): UserListParams {
  const params: UserListParams = { page, per_page: perPage }

  const search = filters.search?.trim()
  if (search) {
    params.search = search
  }

  const roleId = positiveInteger(filters.role_id)
  if (roleId !== undefined) {
    params.role_id = roleId
  }

  if (filters.is_active === '1' || filters.is_active === '0') {
    params.is_active = filters.is_active === '1'
  }

  if (filters.trashed === '1') {
    params.trashed = true
  }

  return params
}
