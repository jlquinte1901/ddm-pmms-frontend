export type YearBarItem = {
  year: number
  count: number
}

type YearBarChartProps = {
  items: YearBarItem[]
  selectedYear: number | null
  onSelect: (year: number) => void
  emptyLabel: string
}

/**
 * Vertical bar chart: implementation years on the x-axis, number of projects
 * on the y-axis. Each bar is a button that filters the dashboard to that year.
 */
export function YearBarChart({
  items,
  selectedYear,
  onSelect,
  emptyLabel,
}: YearBarChartProps) {
  const max = Math.max(...items.map((item) => item.count), 1)

  return (
    <section className="rounded-xl border bg-card p-4">
      <h2 className="text-sm font-semibold text-foreground">
        Projects by implementation year
      </h2>
      <p className="mt-0.5 text-xs text-muted-foreground">
        Click a year to filter the dashboard. Click it again to clear.
      </p>

      {items.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">{emptyLabel}</p>
      ) : (
        <div
          role="group"
          aria-label="Projects by implementation year"
          className="mt-4 flex max-w-2xl items-end gap-3"
        >
          {items.map((item) => {
            const active = item.year === selectedYear
            const height =
              item.count === 0 ? 2 : Math.max(6, (item.count / max) * 100)

            return (
              <button
                key={item.year}
                type="button"
                aria-pressed={active}
                onClick={() => onSelect(item.year)}
                className={`flex flex-1 flex-col items-center gap-1 rounded-md px-1 py-1 outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring ${
                  active ? 'bg-primary/10' : 'hover:bg-muted/60'
                }`}
              >
                <span
                  className={`text-xs font-medium tabular-nums ${
                    active ? 'text-primary' : 'text-foreground'
                  }`}
                >
                  {item.count}
                </span>
                <div className="flex h-40 w-full items-end justify-center">
                  <div
                    aria-hidden="true"
                    className={`w-12 max-w-full rounded-t-md ${
                      active ? 'bg-primary' : 'bg-primary/40'
                    }`}
                    style={{ height: `${height}%` }}
                  />
                </div>
                <span
                  className={`text-xs ${
                    active
                      ? 'font-semibold text-primary'
                      : 'text-muted-foreground'
                  }`}
                >
                  {item.year}
                </span>
              </button>
            )
          })}
        </div>
      )}
    </section>
  )
}
