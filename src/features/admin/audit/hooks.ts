import { useQuery } from '@tanstack/react-query'
import { fetchAuditLogs } from './api'
import type { AuditLogListParams } from './types'

export const auditKeys = {
  all: ['admin', 'audit-logs'] as const,
  list: (params: AuditLogListParams) =>
    [...auditKeys.all, 'list', params] as const,
}

export function useAuditLogs(params: AuditLogListParams) {
  return useQuery({
    queryKey: auditKeys.list(params),
    queryFn: ({ signal }) => fetchAuditLogs(params, signal),
    staleTime: 15_000,
    placeholderData: (previous) => previous,
  })
}
