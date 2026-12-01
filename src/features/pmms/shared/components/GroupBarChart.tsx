import { Link } from 'react-router-dom'

export type ChartItem = {
  label: string
  value: number
  href?: string
}

type GroupBarChartProps = {
  title: string
  description?: string
  items: ChartItem[]
  formatValue: (value: number) => string
  maxValue?: number
  emptyLabel: string
  barClassName?: string
}

/**
 * A lightweight CSS bar chart shared by the dashboard and the reports screen.
 * When an item has an `href`, the whole row links to that filtered view.
 */
export function GroupBarChart({
  title,
  description,
  items,
  formatValue,
  maxValue,
  emptyLabel,
  barClassName = 'bg-primary',
}: GroupBarChartProps) {
  const max = maxValue ?? Math.max(...items.map((item) => item.value), 1)

  return (
    <section className="rounded-xl border bg-card p-4">
      <h2 className="text-sm font-semibold text-foreground">{title}</h2>
      {description ? (
        <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
      ) : null}

      {items.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">{emptyLabel}</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {items.map((item) => {
            const width = max <= 0 ? 0 : Math.min(100, (item.value / max) * 100)

            const row = (
              <>
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="truncate text-foreground">{item.label}</span>
                  <span className="tabular-nums text-muted-foreground">
                    {formatValue(item.value)}
                  </span>
                </div>
                <div
                  aria-hidden="true"
                  className="mt-1 h-2 overflow-hidden rounded-full bg-muted"
                >
                  <div
                    className={`h-full rounded-full ${barClassName}`}
                    style={{ width: `${width}%` }}
                  />
                </div>
              </>
            )

            return (
              <li key={item.label}>
                {item.href ? (
                  <Link
                    to={item.href}
                    className="block rounded-md outline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    {row}
                  </Link>
                ) : (
                  row
                )}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
