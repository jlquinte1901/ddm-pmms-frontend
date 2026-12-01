import { Button } from '@/components/ui/button'
import { PageHeader } from '@/shared/components/PageHeader'
import { ErrorState, LoadingState } from '@/shared/components/states'
import { useUrlFilters } from '@/shared/hooks/useUrlFilters'
import {
  formatDateTime,
  formatMoney,
  formatProgress,
} from '@/shared/lib/formatters'
import { IndicatorCard } from '../components/IndicatorCard'
import { SummaryCard } from '../components/SummaryCard'
import { WatchlistTable } from '../components/WatchlistTable'
import { useDashboard } from '../hooks/useDashboard'
import { useProjectCategories } from '../../projects/hooks/useProjectCategories'
import { INDICATOR_META } from '../../shared/indicatorMeta'
import { GroupBarChart } from '../../shared/components/GroupBarChart'
import { GroupPieChart } from '../../shared/components/GroupPieChart'
import { YearBarChart } from '../../shared/components/YearBarChart'
import {
  PROJECT_STATUS_LABELS,
  PROJECT_STATUSES,
} from '../../projects/types'

function selectedYearFrom(value: string | undefined): number | null {
  const parsed = Number.parseInt(value ?? '', 10)

  return Number.isInteger(parsed) && parsed >= 1900 && parsed <= 2100
    ? parsed
    : null
}

export function DashboardPage() {
  const { filters, setFilters, clearFilters } = useUrlFilters()
  const selectedYear = selectedYearFrom(filters.implementation_year)

  // The year chart always shows every year. When a year is selected, the rest
  // of the dashboard is scoped to that year so the category chart answers
  // "how many Roads / Bridges / Water Supply projects were there that year?".
  const base = useDashboard()
  const filtered = useDashboard(
    selectedYear !== null ? { implementation_year: selectedYear } : {},
    selectedYear !== null,
  )
  const categoriesQuery = useProjectCategories()
  const active = selectedYear !== null ? filtered : base
  const data = active.data
  const isPending =
    base.isPending || (selectedYear !== null && filtered.isPending)
  const isError = base.isError || active.isError
  const error = active.error ?? base.error

  const categories = categoriesQuery.data?.data ?? []
  const categoryCounts = new Map(
    (data?.by_category ?? []).map((row) => [row.category_id, row.count]),
  )
  const categoryRows =
    categories.length > 0
      ? categories
          .map((category) => ({
            category_id: category.id,
            category: category.name,
            count: categoryCounts.get(category.id) ?? 0,
          }))
          .sort(
            (left, right) =>
              right.count - left.count ||
              left.category.localeCompare(right.category),
          )
      : (data?.by_category ?? [])

  function selectYear(year: number) {
    setFilters({ implementation_year: selectedYear === year ? null : year })
  }

  function retry() {
    void base.refetch()

    if (selectedYear !== null) {
      void filtered.refetch()
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="PMMS dashboard"
        description="Monitoring counts, the critical watchlist, and project summaries."
        actions={
          data ? (
            <p className="text-xs text-muted-foreground">
              Updated {formatDateTime(data.generated_at)}
            </p>
          ) : null
        }
      />

      {isPending ? <LoadingState /> : null}

      {isError ? (
        <ErrorState
          error={error}
          title="The dashboard could not be loaded"
          onRetry={retry}
        />
      ) : null}

      {data ? (
        <>
          {selectedYear !== null ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card px-4 py-3">
              <p className="text-sm text-foreground">
                Showing{' '}
                <span className="font-semibold">
                  {data.counts.total.toLocaleString('en-US')}
                </span>{' '}
                {data.counts.total === 1 ? 'project' : 'projects'} from{' '}
                <span className="font-semibold">{selectedYear}</span>.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={clearFilters}
              >
                Clear year
              </Button>
            </div>
          ) : null}

          {data.counts.total === 0 ? (
            <p className="rounded-xl border border-dashed bg-card px-4 py-3 text-sm text-muted-foreground">
              {selectedYear !== null
                ? `No projects were recorded in ${selectedYear}.`
                : 'No projects have been recorded yet. These counts update automatically as Project Engineers register projects.'}
            </p>
          ) : null}

          <section aria-labelledby="dashboard-summary-heading">
            <h2 id="dashboard-summary-heading" className="sr-only">
              Project summary
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <SummaryCard
                label="Total projects"
                value={data.counts.total.toLocaleString('en-US')}
                hint="Within your access scope"
              />
              <SummaryCard
                label="Average progress"
                value={formatProgress(data.average_progress)}
                hint="Across all matching projects"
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

          <section aria-labelledby="dashboard-indicator-heading">
            <h2
              id="dashboard-indicator-heading"
              className="text-sm font-semibold text-foreground"
            >
              Monitoring indicators
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              {INDICATOR_META.map((meta) => (
                <IndicatorCard
                  key={meta.value}
                  meta={meta}
                  count={data.counts.by_indicator[meta.value]}
                />
              ))}
            </div>
          </section>

          <div className="grid gap-4 lg:grid-cols-3">
            <GroupPieChart
              title="Projects by status"
              description="Share of projects in each status."
              items={PROJECT_STATUSES.map((status) => ({
                key: status,
                label: PROJECT_STATUS_LABELS[status],
                value: data.counts.by_status[status],
              }))}
              emptyLabel="No status counts recorded yet."
            />
            <GroupBarChart
              title="Projects by category"
              description={
                selectedYear !== null
                  ? `Category breakdown for ${selectedYear}.`
                  : 'Click a category to open it in the project registry.'
              }
              items={categoryRows.map((row) => ({
                label: row.category,
                value: row.count,
                href:
                  row.count === 0
                    ? undefined
                    : selectedYear !== null
                      ? `/pmms/projects?implementation_year=${selectedYear}&project_category_id=${row.category_id}`
                      : `/pmms/projects?project_category_id=${row.category_id}`,
              }))}
              formatValue={(value) => value.toLocaleString('en-US')}
              emptyLabel="No categories have projects yet."
            />
            <YearBarChart
              items={(base.data?.by_year ?? []).map((row) => ({
                year: row.implementation_year,
                count: row.count,
              }))}
              selectedYear={selectedYear}
              onSelect={selectYear}
              emptyLabel="No implementation years recorded yet."
            />
          </div>

          <WatchlistTable projects={data.watchlist} />
        </>
      ) : null}
    </div>
  )
}
