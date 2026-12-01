import { useState } from 'react'
import { Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/shared/components/PageHeader'
import { Pagination } from '@/shared/components/Pagination'
import { ErrorState, LoadingState } from '@/shared/components/states'
import { useToast } from '@/shared/components/toast/toast-context'
import { usePermission } from '@/shared/auth/usePermission'
import { getErrorMessage } from '@/shared/api/errors'
import { useUrlFilters } from '@/shared/hooks/useUrlFilters'
import {
  formatDateTime,
  formatMoney,
  formatProgress,
} from '@/shared/lib/formatters'
import { PERMISSIONS } from '@/shared/lib/permissions'
import { SummaryCard } from '../../dashboard/components/SummaryCard'
import { useAssignableEngineers } from '../../projects/hooks/useAssignableEngineers'
import { useProjectCategories } from '../../projects/hooks/useProjectCategories'
import { exportProjectReport } from '../api'
import { GroupBarChart } from '../../shared/components/GroupBarChart'
import { GroupPieChart } from '../../shared/components/GroupPieChart'
import { ReportFilters } from '../components/ReportFilters'
import { ReportProjectsTable } from '../components/ReportProjectsTable'
import { useProjectReport, useReportProjects } from '../hooks'
import { toExportParams, toReportParams } from '../params'
import { REPORT_GROUPS } from '../types'

const CHART_LIMIT = 12

export function ReportsPage() {
  const toast = useToast()
  const {
    filters,
    setFilters,
    clearFilters,
    hasFilters,
    page,
    perPage,
    setPage,
  } = useUrlFilters()
  const params = toReportParams(filters)
  const { data, isPending, isError, error, refetch } = useProjectReport(params)
  const projectsQuery = useReportProjects(params, page, perPage)
  const categoriesQuery = useProjectCategories()
  const canAdminister = usePermission(PERMISSIONS.PMMS_PROJECTS_ADMINISTER)
  const engineersQuery = useAssignableEngineers(canAdminister)
  const engineers = canAdminister ? (engineersQuery.data ?? []) : []
  const [exporting, setExporting] = useState(false)

  const groupLabel =
    REPORT_GROUPS.find((group) => group.value === params.group_by)?.label ??
    'Group'

  const groups = data?.groups ?? []
  const chartGroups = groups.slice(0, CHART_LIMIT)

  async function handleExport() {
    setExporting(true)

    try {
      await exportProjectReport(toExportParams(params))
      toast.success('Export started', 'The project report is downloading.')
    } catch (exportError) {
      toast.error('Export failed', getErrorMessage(exportError))
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="PMMS reports"
        description="Filtered project summaries, grouped visuals, project detail, and CSV export."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {data ? (
              <p className="text-xs text-muted-foreground">
                Generated {formatDateTime(data.generated_at)}
              </p>
            ) : null}
            <Button
              type="button"
              variant="outline"
              disabled={exporting}
              onClick={() => void handleExport()}
            >
              <Download aria-hidden="true" />
              {exporting ? 'Exporting\u2026' : 'Export CSV'}
            </Button>
          </div>
        }
      />

      <ReportFilters
        filters={filters}
        categories={categoriesQuery.data?.data ?? []}
        engineers={engineers}
        hasFilters={hasFilters}
        onChange={setFilters}
        onClear={clearFilters}
      />

      {isPending ? <LoadingState label="Loading report" /> : null}

      {isError ? (
        <ErrorState
          error={error}
          title="The report could not be loaded"
          onRetry={() => void refetch()}
        />
      ) : null}

      {data ? (
        <>
          <section aria-labelledby="report-summary-heading">
            <h2 id="report-summary-heading" className="sr-only">
              Report summary
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <SummaryCard
                label="Projects"
                value={data.totals.count.toLocaleString('en-US')}
                hint="Matching the current filters"
              />
              <SummaryCard
                label="Average progress"
                value={formatProgress(data.totals.average_progress)}
                hint="Across matching projects"
              />
              <SummaryCard
                label="Contract amount"
                value={formatMoney(data.totals.contract_amount)}
                hint="Sum of contract amounts"
              />
              <SummaryCard
                label="Revised amount"
                value={formatMoney(data.totals.revised_amount)}
                hint="Sum of revised amounts"
              />
            </div>
          </section>

          {data.totals.count === 0 ? (
            <p className="rounded-xl border border-dashed bg-card px-4 py-6 text-center text-sm text-muted-foreground">
              No projects match these filters. Adjust or clear the filters to
              build a report.
            </p>
          ) : (
            <>
              <div className="grid gap-4 lg:grid-cols-3">
                <GroupPieChart
                  title={`${groupLabel} distribution`}
                  description="Share of matching projects per group."
                  items={groups.map((group) => ({
                    key: group.key,
                    label: group.label,
                    value: group.count,
                  }))}
                  emptyLabel="No groups to chart."
                />
                <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2">
                  <GroupBarChart
                    title={`Projects by ${groupLabel.toLowerCase()}`}
                    description={`Top ${Math.min(groups.length, CHART_LIMIT)} groups by project count.`}
                    items={chartGroups.map((group) => ({
                      label: group.label,
                      value: group.count,
                    }))}
                    formatValue={(value) => value.toLocaleString('en-US')}
                    emptyLabel="No groups to chart."
                  />
                  <GroupBarChart
                    title={`Average progress by ${groupLabel.toLowerCase()}`}
                    description="Average completion percentage per group."
                    items={chartGroups.map((group) => ({
                      label: group.label,
                      value: group.average_progress,
                    }))}
                    formatValue={(value) => `${value}%`}
                    maxValue={100}
                    barClassName="bg-emerald-500"
                    emptyLabel="No groups to chart."
                  />
                </div>
              </div>

              <section className="space-y-3">
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-semibold text-foreground">
                      Projects
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Projects belonging to the current filters.
                    </p>
                  </div>
                  {projectsQuery.data ? (
                    <p className="text-xs text-muted-foreground">
                      {projectsQuery.data.meta.total.toLocaleString('en-US')}{' '}
                      {projectsQuery.data.meta.total === 1
                        ? 'project'
                        : 'projects'}
                    </p>
                  ) : null}
                </div>

                {projectsQuery.isPending ? (
                  <LoadingState variant="table" label="Loading projects" />
                ) : null}

                {projectsQuery.isError ? (
                  <ErrorState
                    error={projectsQuery.error}
                    title="The project list could not be loaded"
                    onRetry={() => void projectsQuery.refetch()}
                  />
                ) : null}

                {projectsQuery.data &&
                projectsQuery.data.data.length === 0 ? (
                  <p className="rounded-xl border border-dashed bg-card px-4 py-6 text-center text-sm text-muted-foreground">
                    No projects belong to the current filters.
                  </p>
                ) : null}

                {projectsQuery.data &&
                projectsQuery.data.data.length > 0 ? (
                  <>
                    <ReportProjectsTable projects={projectsQuery.data.data} />
                    <Pagination
                      page={projectsQuery.data.meta.current_page}
                      lastPage={projectsQuery.data.meta.last_page}
                      total={projectsQuery.data.meta.total}
                      from={projectsQuery.data.meta.from}
                      to={projectsQuery.data.meta.to}
                      onPageChange={setPage}
                    />
                  </>
                ) : null}
              </section>
            </>
          )}
        </>
      ) : null}
    </div>
  )
}
