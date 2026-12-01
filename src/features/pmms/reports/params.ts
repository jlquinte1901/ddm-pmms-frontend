import { INDICATOR_META } from '../shared/indicatorMeta'
import { PROJECT_STATUSES } from '../projects/types'
import {
  REPORT_GROUPS,
  type ReportGroupBy,
  type ReportParams,
} from './types'

const GROUP_SET = new Set<string>(REPORT_GROUPS.map((group) => group.value))
const STATUS_SET = new Set<string>(PROJECT_STATUSES)
const INDICATOR_SET = new Set<string>(INDICATOR_META.map((meta) => meta.value))

export const DEFAULT_GROUP_BY: ReportGroupBy = 'status'

export function isReportGroupBy(value: string | undefined): value is ReportGroupBy {
  return value !== undefined && GROUP_SET.has(value)
}

function positiveInteger(value: string | undefined): number | undefined {
  const parsed = Number.parseInt(value ?? '', 10)

  return Number.isInteger(parsed) && parsed > 0 ? parsed : undefined
}

function text(value: string | undefined): string | undefined {
  const trimmed = value?.trim()

  return trimmed ? trimmed : undefined
}

/**
 * Converts raw URL filters into the validated report parameters. Unknown or
 * invalid values are dropped rather than sent to the server.
 */
export function toReportParams(filters: Record<string, string>): ReportParams {
  const params: ReportParams = {
    group_by: isReportGroupBy(filters.group_by)
      ? filters.group_by
      : DEFAULT_GROUP_BY,
  }

  const q = text(filters.q)
  if (q) {
    params.q = q
  }

  const year = positiveInteger(filters.implementation_year)
  if (year !== undefined) {
    params.implementation_year = year
  }

  const categoryId = positiveInteger(filters.project_category_id)
  if (categoryId !== undefined) {
    params.project_category_id = categoryId
  }

  if (filters.status !== undefined && STATUS_SET.has(filters.status)) {
    params.status = filters.status as ReportParams['status']
  }

  if (filters.indicator !== undefined && INDICATOR_SET.has(filters.indicator)) {
    params.indicator = filters.indicator as ReportParams['indicator']
  }

  const assignedPeId = positiveInteger(filters.assigned_pe_id)
  if (assignedPeId !== undefined) {
    params.assigned_pe_id = assignedPeId
  }

  const contractor = text(filters.contractor)
  if (contractor) {
    params.contractor = contractor
  }

  const fundSource = text(filters.fund_source)
  if (fundSource) {
    params.fund_source = fundSource
  }

  const region = text(filters.region)
  if (region) {
    params.region = region
  }

  const lgu = text(filters.lgu)
  if (lgu) {
    params.lgu = lgu
  }

  return params
}

/**
 * The export endpoint accepts the same filters but not `group_by`.
 */
export function toExportParams(params: ReportParams): ReportParams {
  const rest = { ...params }

  delete rest.group_by

  return rest
}
