import type { UserSummary } from '@/shared/types/api'

export type AuditModule = 'shared' | 'ddm' | 'pmms'

/**
 * Mirrors AuditLogResource.
 */
export type AuditLogEntry = {
  id: number
  module: string
  action: string
  auditable_type: string | null
  auditable_id: number | null
  old_values: Record<string, unknown> | null
  new_values: Record<string, unknown> | null
  context: Record<string, unknown> | null
  ip_address: string | null
  request_id: string | null
  user?: UserSummary | null
  created_at: string | null
}

export type AuditLogListParams = {
  user_id?: number
  module?: AuditModule
  action?: string
  auditable_type?: string
  auditable_id?: number
  from?: string
  to?: string
  page?: number
  per_page?: number
}
