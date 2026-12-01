import type { Indicator, ProjectStatus } from '@/shared/types/api'

export const REPORT_GROUPS = [
  { value: 'status', label: 'Status' },
  { value: 'indicator', label: 'Indicator' },
  { value: 'category', label: 'Category' },
  { value: 'implementation_year', label: 'Implementation year' },
  { value: 'assigned_pe', label: 'Assigned PE' },
  { value: 'fund_source', label: 'Fund source' },
  { value: 'region', label: 'Region' },
  { value: 'lgu', label: 'LGU' },
  { value: 'contractor', label: 'Contractor' },
] as const

export type ReportGroupBy = (typeof REPORT_GROUPS)[number]['value']

/**
 * Mirrors ProjectFilter::toArray(). A null value means "no filter".
 */
export type ReportFilters = {
  implementation_year: number | null
  project_category_id: number | null
  status: ProjectStatus | null
  indicator: Indicator | null
  assigned_pe_id: number | null
  contractor: string | null
  fund_source: string | null
  region: string | null
  lgu: string | null
  q: string | null
}

export type ReportTotals = {
  count: number
  contract_amount: string
  revised_amount: string
  average_progress: number
}

export type ReportGroup = {
  key: string | number
  label: string
  count: number
  contract_amount: string
  revised_amount: string
  average_progress: number
}

/**
 * Mirrors the raw JSON returned by GET /api/v1/pmms/reports/projects.
 */
export type ProjectReportResponse = {
  filters: ReportFilters
  group_by: ReportGroupBy
  totals: ReportTotals
  groups: ReportGroup[]
  generated_at: string
}

/**
 * Query parameters accepted by the report and export endpoints. `group_by`
 * is only sent to the summary endpoint.
 */
export type ReportParams = {
  group_by?: ReportGroupBy
  q?: string
  implementation_year?: number
  project_category_id?: number
  status?: ProjectStatus
  indicator?: Indicator
  assigned_pe_id?: number
  contractor?: string
  fund_source?: string
  region?: string
  lgu?: string
}
