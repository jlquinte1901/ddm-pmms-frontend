import type { DashboardParams } from './types'

export const dashboardKeys = {
  all: ['pmms', 'dashboard'] as const,
  detail: (params: DashboardParams) =>
    [...dashboardKeys.all, params] as const,
}
