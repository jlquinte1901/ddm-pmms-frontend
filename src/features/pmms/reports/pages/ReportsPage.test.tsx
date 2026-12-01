import { describe, expect, it } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import {
  makePaginated,
  makeProject,
  makeProjectCategory,
  makeProjectReport,
  makeUser,
} from '@/test/fixtures'
import {
  projectCategoriesHandler,
  projectReportHandler,
  projectsHandler,
} from '@/test/msw/handlers'
import { server } from '@/test/msw/server'
import { renderWithProviders } from '@/test/render'
import { ReportsPage } from './ReportsPage'

const report = makeProjectReport({
  totals: {
    count: 8,
    contract_amount: '1000000.00',
    revised_amount: '1200000.00',
    average_progress: 55.5,
  },
  groups: [
    {
      key: 'ongoing',
      label: 'Ongoing',
      count: 5,
      contract_amount: '700000.00',
      revised_amount: '800000.00',
      average_progress: 60,
    },
    {
      key: 'completed',
      label: 'Completed',
      count: 3,
      contract_amount: '300000.00',
      revised_amount: '400000.00',
      average_progress: 100,
    },
  ],
})

function renderReports() {
  return renderWithProviders(<ReportsPage />, {
    route: '/pmms/reports',
    user: makeUser({ permissions: ['pmms.reports.view'] }),
  })
}

describe('ReportsPage', () => {
  it('renders totals, visual charts, and the projects behind the filters', async () => {
    server.use(
      projectReportHandler(report),
      projectsHandler(
        makePaginated([
          makeProject({
            id: 42,
            project_name: 'Riverside Bridge Repair',
            contract_number: 'CED-2026-042',
          }),
        ]),
      ),
      projectCategoriesHandler(
        makePaginated([makeProjectCategory({ id: 1, name: 'Roads' })]),
      ),
    )

    renderReports()

    expect(
      await screen.findByText('Riverside Bridge Repair'),
    ).toBeInTheDocument()
    expect(screen.getByText('Status distribution')).toBeInTheDocument()
    expect(screen.getByText('Projects by status')).toBeInTheDocument()
    expect(screen.getByText('Average progress by status')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /Export CSV/i }),
    ).toBeInTheDocument()

    const table = screen.getByRole('table')

    expect(within(table).getByText('CED-2026-042')).toBeInTheDocument()
    expect(within(table).getByText('Ongoing')).toBeInTheDocument()
  })

  it('sends the selected group_by value to the server', async () => {
    let requestedGroup: string | null = null

    server.use(
      http.get('*/api/v1/pmms/reports/projects', ({ request }) => {
        requestedGroup = new URL(request.url).searchParams.get('group_by')

        return HttpResponse.json(report)
      }),
      projectsHandler(makePaginated([makeProject()])),
      projectCategoriesHandler(makePaginated([])),
    )

    renderReports()
    await screen.findByRole('table')

    await userEvent.selectOptions(screen.getByLabelText('Group by'), 'category')

    await waitFor(() => expect(requestedGroup).toBe('category'))
  })
})
