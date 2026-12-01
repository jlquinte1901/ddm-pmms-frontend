import { apiClient } from '@/shared/api/client'
import type { DashboardParams, DashboardResponse } from './types'

export async function fetchDashboard(
  params: DashboardParams = {},
  signal?: AbortSignal,
): Promise<DashboardResponse> {
  const { data } = await apiClient.get<DashboardResponse>('/pmms/dashboard', {
    params,
    signal,
  })

  return data
}
