import { describe, expect, it } from 'vitest'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  makePaginated,
  makePermission,
  makeRole,
  makeUser,
} from '@/test/fixtures'
import {
  permissionsHandler,
  roleDetailHandler,
  rolesHandler,
} from '@/test/msw/handlers'
import { server } from '@/test/msw/server'
import { renderWithProviders } from '@/test/render'
import { RolesPage } from './RolesPage'

const viewPermission = makePermission('ddm.documents.view')

const superRole = {
  ...makeRole('super_admin', 'Super Admin'),
  id: 1,
  is_system: true,
  permissions_count: 20,
}

const customRole = {
  ...makeRole('report_auditor', 'Report Auditor'),
  id: 2,
  is_system: false,
  permissions_count: 1,
}

function renderRoles() {
  return renderWithProviders(<RolesPage />, {
    route: '/admin/roles',
    user: makeUser({ permissions: ['roles.manage'] }),
  })
}

function useDefaultHandlers() {
  server.use(
    rolesHandler(makePaginated([superRole, customRole])),
    permissionsHandler(makePaginated([viewPermission])),
  )
}

describe('RolesPage', () => {
  it('renders system and custom roles with the right actions', async () => {
    useDefaultHandlers()
    renderRoles()

    expect(await screen.findByText('Super Admin')).toBeInTheDocument()
    expect(screen.getByText('Report Auditor')).toBeInTheDocument()
    expect(screen.getByText('System')).toBeInTheDocument()
    expect(screen.getByText('Custom')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Add role/i })).toBeInTheDocument()

    const superRow = screen.getByText('Super Admin').closest('tr') as HTMLElement
    const customRow = screen
      .getByText('Report Auditor')
      .closest('tr') as HTMLElement

    expect(within(superRow).queryByRole('button', { name: /Edit/i })).toBeNull()
    expect(within(customRow).getByRole('button', { name: /Edit/i })).toBeInTheDocument()
    expect(within(customRow).getByRole('button', { name: /Delete/i })).toBeInTheDocument()
  })

  it('opens the role permission matrix with current grants', async () => {
    useDefaultHandlers()
    server.use(
      roleDetailHandler({ ...superRole, permissions: [viewPermission] }),
    )

    renderRoles()

    const row = (await screen.findByText('Super Admin')).closest('tr')
    expect(row).not.toBeNull()

    await userEvent.click(
      within(row as HTMLElement).getByRole('button', {
        name: /Permissions/i,
      }),
    )

    const checkbox = await screen.findByRole('checkbox', {
      name: /ddm.documents.view/i,
    })

    expect(checkbox).toBeChecked()
  })

  it('opens the create role form with a permission checklist', async () => {
    useDefaultHandlers()
    renderRoles()

    await screen.findByText('Super Admin')
    await userEvent.click(screen.getByRole('button', { name: /Add role/i }))

    expect(await screen.findByLabelText('Name')).toBeInTheDocument()

    const dialog = screen.getByRole('dialog')

    expect(
      within(dialog).getByRole('checkbox', { name: /ddm.documents.view/i }),
    ).toBeInTheDocument()
  })
})
