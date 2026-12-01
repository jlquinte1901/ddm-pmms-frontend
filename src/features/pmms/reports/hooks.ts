import { useQuery } from '@tanstack/react-query'
import { fetchProjectReport, fetchReportProjects } from './api'
import type { ReportParams } from './types'

export const reportKeys = {
  all: ['pmms', 'reports'] as const,
  projects: (params: ReportParams) =>
    [...reportKeys.all, 'projects', params] as const,
  projectRows: (params: ReportParams, page: number, perPage: number) =>
    [...reportKeys.all, 'project-rows', params, page, perPage] as const,
}

export function useProjectReport(params: ReportParams) {
  return useQuery({
    queryKey: reportKeys.projects(params),
    queryFn: ({ signal }) => fetchProjectReport(params, signal),
    staleTime: 30_000,
    placeholderData: (previous) => previous,
  })
}

export function useReportProjects(
  params: ReportParams,
  page: number,
  perPage: number,
) {
  return useQuery({
    queryKey: reportKeys.projectRows(params, page, perPage),
    queryFn: ({ signal }) =>
      fetchReportProjects(params, page, perPage, signal),
    staleTime: 30_000,
    placeholderData: (previous) => previous,
  })
}
