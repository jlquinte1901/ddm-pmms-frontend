import type { AuditLogListParams, AuditModule } from './types'

const MODULES = new Set<string>(['shared', 'ddm', 'pmms'])

function positiveInteger(value: string | undefined): number | undefined {
  const parsed = Number.parseInt(value ?? '', 10)

  return Number.isInteger(parsed) && parsed > 0 ? parsed : undefined
}

function text(value: string | undefined): string | undefined {
  const trimmed = value?.trim()

  return trimmed ? trimmed : undefined
}

function date(value: string | undefined): string | undefined {
  const trimmed = value?.trim()

  return trimmed && /^\d{4}-\d{2}-\d{2}$/.test(trimmed) ? trimmed : undefined
}

/**
 * Converts raw URL filters into the validated audit-log parameters.
 */
export function toAuditLogParams(
  filters: Record<string, string>,
  page: number,
  perPage: number,
): AuditLogListParams {
  const params: AuditLogListParams = { page, per_page: perPage }

  if (filters.module !== undefined && MODULES.has(filters.module)) {
    params.module = filters.module as AuditModule
  }

  const action = text(filters.action)
  if (action) {
    params.action = action
  }

  const auditableType = text(filters.auditable_type)
  if (auditableType) {
    params.auditable_type = auditableType
  }

  const auditableId = positiveInteger(filters.auditable_id)
  if (auditableId !== undefined) {
    params.auditable_id = auditableId
  }

  const userId = positiveInteger(filters.user_id)
  if (userId !== undefined) {
    params.user_id = userId
  }

  const from = date(filters.from)
  if (from) {
    params.from = from
  }

  const to = date(filters.to)
  if (to) {
    params.to = to
  }

  return params
}
