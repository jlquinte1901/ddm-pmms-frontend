import { useState, type FormEvent } from 'react'
import { SlidersHorizontal } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { PageHeader } from '@/shared/components/PageHeader'
import { Pagination } from '@/shared/components/Pagination'
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '@/shared/components/states'
import { useUrlFilters } from '@/shared/hooks/useUrlFilters'
import { formatDateTime } from '@/shared/lib/formatters'
import { AuditLogDetailSheet } from '../components/AuditLogDetailSheet'
import { useAuditLogs } from '../hooks'
import { toAuditLogParams } from '../params'
import type { AuditLogEntry } from '../types'

const labelClassName = 'block text-xs font-medium text-muted-foreground'

const selectClassName =
  'h-8 w-full rounded-lg border border-input bg-transparent px-2 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30'

function targetLabel(entry: AuditLogEntry): string {
  if (entry.auditable_type === null) {
    return '\u2014'
  }

  const type = entry.auditable_type.split('\\').pop() ?? entry.auditable_type

  return entry.auditable_id !== null ? `${type} #${entry.auditable_id}` : type
}

export function AuditLogsPage() {
  const {
    filters,
    setFilters,
    clearFilters,
    hasFilters,
    page,
    perPage,
    setPage,
  } = useUrlFilters()

  const params = toAuditLogParams(filters, page, perPage)
  const { data, isPending, isError, error, refetch } = useAuditLogs(params)
  const [selected, setSelected] = useState<AuditLogEntry | null>(null)

  function handleApply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const form = new FormData(event.currentTarget)

    function value(key: string): string | null {
      const raw = form.get(key)
      const text = typeof raw === 'string' ? raw.trim() : ''

      return text === '' ? null : text
    }

    setFilters({
      module: value('module'),
      action: value('action'),
      auditable_type: value('auditable_type'),
      auditable_id: value('auditable_id'),
      from: value('from'),
      to: value('to'),
    })
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Audit trail"
        description="Read-only system activity across the shared, DDM, and PMMS modules."
        actions={
          data ? (
            <p className="text-xs text-muted-foreground">
              {data.meta.total.toLocaleString('en-US')}{' '}
              {data.meta.total === 1 ? 'entry' : 'entries'} in scope
            </p>
          ) : null
        }
      />

      <section aria-label="Audit filters" className="rounded-xl border bg-card p-4">
        <form
          onSubmit={handleApply}
          className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6"
        >
          <div className="space-y-1">
            <label htmlFor="audit-module" className={labelClassName}>
              Module
            </label>
            <select
              id="audit-module"
              name="module"
              className={selectClassName}
              defaultValue={filters.module ?? ''}
            >
              <option value="">All modules</option>
              <option value="shared">Shared</option>
              <option value="ddm">DDM</option>
              <option value="pmms">PMMS</option>
            </select>
          </div>

          <div className="space-y-1">
            <label htmlFor="audit-action" className={labelClassName}>
              Action
            </label>
            <Input
              key={filters.action ?? ''}
              id="audit-action"
              name="action"
              defaultValue={filters.action ?? ''}
              placeholder="e.g. project_updated"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="audit-type" className={labelClassName}>
              Target type
            </label>
            <select
              id="audit-type"
              name="auditable_type"
              className={selectClassName}
              defaultValue={filters.auditable_type ?? ''}
            >
              <option value="">All targets</option>
              <option value="App\Models\User">User</option>
              <option value="App\Models\Project">Project</option>
              <option value="App\Models\ProjectCategory">Project category</option>
              <option value="App\Models\Document">Document</option>
              <option value="App\Models\DocumentCategory">
                Document category
              </option>
              <option value="App\Models\DocumentDownloadRequest">
                Download request
              </option>
            </select>
          </div>

          <div className="space-y-1">
            <label htmlFor="audit-id" className={labelClassName}>
              Target ID
            </label>
            <Input
              key={filters.auditable_id ?? ''}
              id="audit-id"
              name="auditable_id"
              type="number"
              min={1}
              defaultValue={filters.auditable_id ?? ''}
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="audit-from" className={labelClassName}>
              From
            </label>
            <Input
              key={filters.from ?? ''}
              id="audit-from"
              name="from"
              type="date"
              defaultValue={filters.from ?? ''}
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="audit-to" className={labelClassName}>
              To
            </label>
            <Input
              key={filters.to ?? ''}
              id="audit-to"
              name="to"
              type="date"
              defaultValue={filters.to ?? ''}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:col-span-2 lg:col-span-6">
            <Button type="submit">Apply filters</Button>
            {hasFilters ? (
              <Button type="button" variant="ghost" onClick={clearFilters}>
                <SlidersHorizontal aria-hidden="true" />
                Clear filters
              </Button>
            ) : null}
          </div>
        </form>
      </section>

      {isPending ? (
        <LoadingState variant="table" label="Loading audit trail" />
      ) : null}

      {isError ? (
        <ErrorState
          error={error}
          title="The audit trail could not be loaded"
          onRetry={() => void refetch()}
        />
      ) : null}

      {data && data.data.length === 0 ? (
        <EmptyState
          title="No audit entries match these filters"
          description={
            hasFilters
              ? 'Adjust or clear the filters to see other activity.'
              : 'Activity appears here as changes are recorded.'
          }
          action={
            hasFilters ? (
              <Button type="button" variant="outline" onClick={clearFilters}>
                Clear filters
              </Button>
            ) : undefined
          }
        />
      ) : null}

      {data && data.data.length > 0 ? (
        <>
          <div className="overflow-x-auto rounded-xl border bg-card">
            <table className="w-full text-sm">
              <caption className="sr-only">System audit trail</caption>
              <thead className="bg-muted/60 text-left text-xs tracking-wide text-muted-foreground uppercase">
                <tr>
                  <th scope="col" className="px-4 py-2 font-medium">
                    When
                  </th>
                  <th scope="col" className="px-4 py-2 font-medium">
                    Module
                  </th>
                  <th scope="col" className="px-4 py-2 font-medium">
                    Action
                  </th>
                  <th scope="col" className="px-4 py-2 font-medium">
                    Target
                  </th>
                  <th scope="col" className="px-4 py-2 font-medium">
                    User
                  </th>
                  <th scope="col" className="px-4 py-2 font-medium">
                    IP address
                  </th>
                  <th scope="col" className="px-4 py-2 text-right font-medium">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {data.data.map((entry) => (
                  <tr key={entry.id} className="align-top">
                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                      {formatDateTime(entry.created_at)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="outline">{entry.module}</Badge>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-foreground">
                      {entry.action}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {targetLabel(entry)}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {entry.user?.full_name ?? 'System'}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                      {entry.ip_address ?? '\u2014'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelected(entry)}
                      >
                        View
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination
            page={data.meta.current_page}
            lastPage={data.meta.last_page}
            total={data.meta.total}
            from={data.meta.from}
            to={data.meta.to}
            onPageChange={setPage}
          />
        </>
      ) : null}

      <AuditLogDetailSheet
        entry={selected}
        onOpenChange={(open) => {
          if (!open) {
            setSelected(null)
          }
        }}
      />
    </div>
  )
}
