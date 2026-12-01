import type { ChangeEvent, FormEvent } from 'react'
import { SlidersHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { UrlFilterValue, UrlFilters } from '@/shared/hooks/useUrlFilters'
import type { ProjectCategory, UserSummary } from '@/shared/types/api'
import { INDICATOR_META } from '../../shared/indicatorMeta'
import {
  PROJECT_STATUS_LABELS,
  PROJECT_STATUSES,
} from '../../projects/types'
import { REPORT_GROUPS } from '../types'

const selectClassName =
  'h-8 w-full rounded-lg border border-input bg-transparent px-2 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30'

const labelClassName = 'block text-xs font-medium text-muted-foreground'

function yearOptions(): number[] {
  const currentYear = new Date().getFullYear()

  return Array.from({ length: 8 }, (_, index) => currentYear + 1 - index)
}

type ReportFiltersProps = {
  filters: UrlFilters
  categories: ProjectCategory[]
  engineers: UserSummary[]
  hasFilters: boolean
  onChange: (values: Record<string, UrlFilterValue>) => void
  onClear: () => void
}

export function ReportFilters({
  filters,
  categories,
  engineers,
  hasFilters,
  onChange,
  onClear,
}: ReportFiltersProps) {
  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const value = new FormData(event.currentTarget).get('q')

    onChange({ q: typeof value === 'string' ? value.trim() : null })
  }

  function textFilter(key: string) {
    return {
      value: filters[key] ?? '',
      onChange: (event: ChangeEvent<HTMLInputElement>) =>
        onChange({ [key]: event.target.value.trim() || null }),
    }
  }

  return (
    <section aria-label="Report filters" className="rounded-xl border bg-card p-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <form
          role="search"
          onSubmit={handleSearch}
          className="flex items-end gap-2 sm:col-span-2"
        >
          <div className="flex-1 space-y-1">
            <label htmlFor="report-search" className={labelClassName}>
              Search
            </label>
            <Input
              key={filters.q ?? ''}
              id="report-search"
              name="q"
              type="search"
              defaultValue={filters.q ?? ''}
              placeholder="Project name, contract no., location, contractor"
            />
          </div>
          <Button type="submit" variant="outline">
            Search
          </Button>
        </form>

        <div className="space-y-1">
          <label htmlFor="report-group" className={labelClassName}>
            Group by
          </label>
          <select
            id="report-group"
            className={selectClassName}
            value={filters.group_by ?? 'status'}
            onChange={(event) =>
              onChange({
                group_by:
                  event.target.value === 'status' ? null : event.target.value,
              })
            }
          >
            {REPORT_GROUPS.map((group) => (
              <option key={group.value} value={group.value}>
                {group.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label htmlFor="report-year" className={labelClassName}>
            Implementation year
          </label>
          <select
            id="report-year"
            className={selectClassName}
            value={filters.implementation_year ?? ''}
            onChange={(event) =>
              onChange({ implementation_year: event.target.value || null })
            }
          >
            <option value="">All years</option>
            {yearOptions().map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label htmlFor="report-status" className={labelClassName}>
            Status
          </label>
          <select
            id="report-status"
            className={selectClassName}
            value={filters.status ?? ''}
            onChange={(event) =>
              onChange({ status: event.target.value || null })
            }
          >
            <option value="">All statuses</option>
            {PROJECT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {PROJECT_STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label htmlFor="report-indicator" className={labelClassName}>
            Indicator
          </label>
          <select
            id="report-indicator"
            className={selectClassName}
            value={filters.indicator ?? ''}
            onChange={(event) =>
              onChange({ indicator: event.target.value || null })
            }
          >
            <option value="">All indicators</option>
            {INDICATOR_META.map((meta) => (
              <option key={meta.value} value={meta.value}>
                {meta.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label htmlFor="report-category" className={labelClassName}>
            Category
          </label>
          <select
            id="report-category"
            className={selectClassName}
            value={filters.project_category_id ?? ''}
            onChange={(event) =>
              onChange({ project_category_id: event.target.value || null })
            }
          >
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        {engineers.length > 0 ? (
          <div className="space-y-1">
            <label htmlFor="report-assigned-pe" className={labelClassName}>
              Assigned PE
            </label>
            <select
              id="report-assigned-pe"
              className={selectClassName}
              value={filters.assigned_pe_id ?? ''}
              onChange={(event) =>
                onChange({ assigned_pe_id: event.target.value || null })
              }
            >
              <option value="">All Project Engineers</option>
              {engineers.map((engineer) => (
                <option key={engineer.id} value={engineer.id}>
                  {engineer.full_name}
                </option>
              ))}
            </select>
          </div>
        ) : null}

        <div className="space-y-1">
          <label htmlFor="report-fund-source" className={labelClassName}>
            Fund source
          </label>
          <Input id="report-fund-source" {...textFilter('fund_source')} />
        </div>

        <div className="space-y-1">
          <label htmlFor="report-region" className={labelClassName}>
            Region
          </label>
          <Input id="report-region" {...textFilter('region')} />
        </div>

        <div className="space-y-1">
          <label htmlFor="report-lgu" className={labelClassName}>
            LGU
          </label>
          <Input id="report-lgu" {...textFilter('lgu')} />
        </div>

        <div className="space-y-1">
          <label htmlFor="report-contractor" className={labelClassName}>
            Contractor
          </label>
          <Input id="report-contractor" {...textFilter('contractor')} />
        </div>
      </div>

      {hasFilters ? (
        <div className="mt-3">
          <Button type="button" variant="ghost" onClick={onClear}>
            <SlidersHorizontal aria-hidden="true" />
            Clear filters
          </Button>
        </div>
      ) : null}
    </section>
  )
}
