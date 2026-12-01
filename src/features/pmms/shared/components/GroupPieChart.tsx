const COLORS = [
  '#2563eb',
  '#16a34a',
  '#f59e0b',
  '#dc2626',
  '#7c3aed',
  '#0891b2',
  '#db2777',
  '#65a30d',
  '#ea580c',
  '#4f46e5',
  '#0d9488',
  '#9333ea',
]

export const CHART_COLORS = COLORS

export type PieItem = {
  key: string | number
  label: string
  value: number
}

type GroupPieChartProps = {
  title: string
  description?: string
  items: PieItem[]
  emptyLabel: string
}

/**
 * A dependency-free donut chart built with a conic gradient. Each slice is the
 * item's share of the total.
 */
export function GroupPieChart({
  title,
  description,
  items,
  emptyLabel,
}: GroupPieChartProps) {
  const visible = items.filter((item) => item.value > 0)
  const total = visible.reduce((sum, item) => sum + item.value, 0)

  const cumulative = visible.reduce<number[]>((sums, item, index) => {
    const previous = index === 0 ? 0 : sums[index - 1]

    return [...sums, previous + item.value]
  }, [])

  const slices = visible.map((item, index) => {
    const start = index === 0 ? 0 : (cumulative[index - 1] / total) * 100
    const end = (cumulative[index] / total) * 100

    return {
      item,
      color: COLORS[index % COLORS.length],
      percent: (item.value / total) * 100,
      stop: `${COLORS[index % COLORS.length]} ${start}% ${end}%`,
    }
  })

  return (
    <section className="rounded-xl border bg-card p-4">
      <h2 className="text-sm font-semibold text-foreground">{title}</h2>
      {description ? (
        <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
      ) : null}

      {visible.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">{emptyLabel}</p>
      ) : (
        <div className="mt-3 flex flex-col items-center gap-4 sm:flex-row">
          <div
            role="img"
            aria-label={`${title}. ${visible
              .map((item) => `${item.label}: ${item.value}`)
              .join(', ')}`}
            className="relative h-40 w-40 shrink-0 rounded-full"
            style={{
              background: `conic-gradient(${slices
                .map((slice) => slice.stop)
                .join(', ')})`,
            }}
          >
            <div className="absolute inset-7 grid place-items-center rounded-full bg-card">
              <div className="text-center">
                <p className="text-xl font-semibold tabular-nums text-foreground">
                  {total.toLocaleString('en-US')}
                </p>
                <p className="text-xs text-muted-foreground">projects</p>
              </div>
            </div>
          </div>

          <ul className="w-full space-y-1.5">
            {slices.map((slice) => (
              <li
                key={slice.item.key}
                className="flex items-center justify-between gap-2 text-sm"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="size-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: slice.color }}
                  />
                  <span className="truncate text-foreground">
                    {slice.item.label}
                  </span>
                </span>
                <span className="shrink-0 tabular-nums text-muted-foreground">
                  {slice.item.value} ({slice.percent.toFixed(1)}%)
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
