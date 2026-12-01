import { apiClient } from '@/shared/api/client'
import type { Paginated, Project } from '@/shared/types/api'
import { toExportParams } from './params'
import type { ProjectReportResponse, ReportParams } from './types'

export async function fetchProjectReport(
  params: ReportParams,
  signal?: AbortSignal,
): Promise<ProjectReportResponse> {
  const { data } = await apiClient.get<ProjectReportResponse>(
    '/pmms/reports/projects',
    { params, signal },
  )

  return data
}

/**
 * The projects behind the report filters. The report endpoint only returns
 * grouped aggregates, so the detail table reads the project registry with the
 * same filters and the same server-side scope.
 */
export async function fetchReportProjects(
  params: ReportParams,
  page: number,
  perPage: number,
  signal?: AbortSignal,
): Promise<Paginated<Project>> {
  const { data } = await apiClient.get<Paginated<Project>>('/pmms/projects', {
    params: { ...toExportParams(params), page, per_page: perPage },
    signal,
  })

  return data
}

function filenameFromDisposition(disposition: unknown): string | null {
  if (typeof disposition !== 'string') {
    return null
  }

  const utf8 = /filename\*=UTF-8''([^;]+)/i.exec(disposition)

  if (utf8?.[1]) {
    try {
      return decodeURIComponent(utf8[1])
    } catch {
      return utf8[1]
    }
  }

  const quoted = /filename="?([^";]+)"?/i.exec(disposition)

  return quoted?.[1] ?? null
}

/**
 * Streams the CSV export. The backend records the export in the audit trail.
 */
export async function exportProjectReport(
  params: ReportParams,
): Promise<void> {
  const response = await apiClient.get<Blob>(
    '/pmms/reports/projects/export',
    { params, responseType: 'blob' },
  )
  const filename =
    filenameFromDisposition(response.headers['content-disposition']) ??
    'project-report.csv'
  const url = URL.createObjectURL(response.data)
  const link = document.createElement('a')

  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
