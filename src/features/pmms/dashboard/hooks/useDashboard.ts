import { useQuery } from '@tanstack/react-query'
import { fetchDashboard } from '../api'
import { dashboardKeys } from '../queryKeys'
import type { DashboardParams } from '../types'

export function useDashboard(
  params: DashboardParams = {},
  enabled = true,
) {
  return useQuery({
    queryKey: dashboardKeys.detail(params),
    queryFn: ({ signal }) => fetchDashboard(params, signal),
    staleTime: 60_000,
    enabled,
  })
}
