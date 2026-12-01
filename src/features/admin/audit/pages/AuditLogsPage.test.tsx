import { describe, expect, it } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { makeAuditLog, makePaginated, makeUser } from '@/test/fixtures'
import { auditLogsHandler } from '@/test/msw/handlers'
import { server } from '@/test/msw/server'
import { renderWithProviders } from '@/test/render'
import { AuditLogsPage } from './AuditLogsPage'

function renderAuditLogs() {
  return renderWithProviders(<AuditLogsPage />, {
    route: '/admin/audit-logs',
    user: makeUser({ permissions: ['audit.view'] }),
  })
}

describe('AuditLogsPage', () => {
  it('renders audit entries and opens the detail sheet', async () => {
    server.use(auditLogsHandler(makePaginated([makeAuditLog()])))
    renderAuditLogs()

    expect(await screen.findByText('project_updated')).toBeInTheDocument()
    expect(screen.getByText('Project #10')).toBeInTheDocument()
    expect(screen.getByText('Super Admin')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'View' }))

    expect(await screen.findByText('Audit entry')).toBeInTheDocument()
    expect(screen.getByText('Before')).toBeInTheDocument()
    expect(screen.getByText('After')).toBeInTheDocument()
    expect(screen.getByText(/ongoing/)).toBeInTheDocument()
    expect(screen.getByText(/completed/)).toBeInTheDocument()
  })

  it('sends the selected module filter to the server', async () => {
    let requestedModule: string | null = null

    server.use(
      http.get('*/api/v1/audit-logs', ({ request }) => {
        requestedModule = new URL(request.url).searchParams.get('module')

        return HttpResponse.json(makePaginated([makeAuditLog()]))
      }),
    )

    renderAuditLogs()
    await screen.findByText('project_updated')

    await userEvent.selectOptions(screen.getByLabelText('Module'), 'ddm')
    await userEvent.click(screen.getByRole('button', { name: 'Apply filters' }))

    await waitFor(() => expect(requestedModule).toBe('ddm'))
  })
})
