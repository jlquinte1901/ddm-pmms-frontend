import type { AuthUser, Permission } from '@/shared/types/api'

/**
 * Mirrors UserResource. `permissions` is only present on the show endpoint,
 * where it holds the user's effective permissions.
 */
export type AdminUser = Omit<AuthUser, 'permissions'> & {
  permissions?: Permission[]
}

export type UserListParams = {
  search?: string
  role_id?: number
  is_active?: boolean
  trashed?: boolean
  page?: number
  per_page?: number
}

export type UserPayload = {
  full_name: string
  email: string
  role_id: number
  section: string | null
}

export type CreateUserPayload = UserPayload & {
  password: string
  password_confirmation: string
}

export type UpdateUserPayload = UserPayload & {
  password?: string
  password_confirmation?: string
}
