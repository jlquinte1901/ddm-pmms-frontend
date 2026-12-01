import { apiClient } from '@/shared/api/client'
import type { Paginated } from '@/shared/types/api'
import type {
  AuditLogEntry,
  AuditLogListParams,
} from './types'

export async function fetchAuditLogs(
  params: AuditLogListParams,
  signal?: AbortSignal,
): Promise<Paginated<AuditLogEntry>> {
  const { data } = await apiClient.get<Paginated<AuditLogEntry>>(
    '/audit-logs',
    { params, signal },
  )

  return data
}

export async function fetchAuditLog(
  auditLogId: number,
  signal?: AbortSignal,
): Promise<AuditLogEntry> {
  const { data } = await apiClient.get<{ data: AuditLogEntry }>(
    `/audit-logs/${auditLogId}`,
    { signal },
  )

  return data.data
}
