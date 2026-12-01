import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import {
  formatMoney,
  formatProgress,
} from '@/shared/lib/formatters'
import type { Project } from '@/shared/types/api'

type ReportProjectsTableProps = {
  projects: Project[]
}

export function ReportProjectsTable({ projects }: ReportProjectsTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border bg-card">
      <table className="w-full text-sm">
        <caption className="sr-only">
          Projects matching the current report filters
        </caption>
        <thead className="bg-muted/60 text-left text-xs tracking-wide text-muted-foreground uppercase">
          <tr>
            <th scope="col" className="px-4 py-2 font-medium">
              Project
            </th>
            <th scope="col" className="px-4 py-2 font-medium">
              Category
            </th>
            <th scope="col" className="px-4 py-2 font-medium">
              Year
            </th>
            <th scope="col" className="px-4 py-2 font-medium">
              Status
            </th>
            <th scope="col" className="px-4 py-2 font-medium">
              Assigned PE
            </th>
            <th scope="col" className="px-4 py-2 text-right font-medium">
              Progress
            </th>
            <th scope="col" className="px-4 py-2 text-right font-medium">
              Contract amount
            </th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {projects.map((project) => (
            <tr key={project.id} className="align-top">
              <td className="px-4 py-3">
                <Link
                  to={`/pmms/projects/${project.id}`}
                  className="font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {project.project_name}
                </Link>
                {project.contract_number ? (
                  <p className="text-xs text-muted-foreground">
                    {project.contract_number}
                  </p>
                ) : null}
              </td>
              <td className="px-4 py-3 text-muted-foreground">
                {project.category?.name ?? '\u2014'}
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                {project.implementation_year}
              </td>
              <td className="px-4 py-3">
                <Badge variant="outline">{project.status_label}</Badge>
              </td>
              <td className="px-4 py-3 text-muted-foreground">
                {project.assigned_pe?.full_name ?? '\u2014'}
              </td>
              <td className="px-4 py-3 text-right tabular-nums text-muted-foreground">
                {formatProgress(project.progress_percentage)}
              </td>
              <td className="px-4 py-3 text-right tabular-nums text-muted-foreground">
                {formatMoney(project.contract_amount)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
