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
  rolesHandler,
  userDetailHandler,
  usersHandler,
} from '@/test/msw/handlers'
import { server } from '@/test/msw/server'
import { renderWithProviders } from '@/test/render'
import { UsersPage } from './UsersPage'

const viewPermission = makePermission('ddm.documents.view')

const adminRole = { ...makeRole('admin', 'Admin'), id: 1 }
const viewerRole = { ...makeRole('viewer', 'Viewer'), id: 2 }

const admin = makeUser({
  role: adminRole,
  overrides: {
    id: 2,
    full_name: 'Alice Admin',
    email: 'alice@ced.com',
  },
})

const viewer = makeUser({
  role: viewerRole,
  overrides: {
    id: 3,
    full_name: 'Victor Viewer',
    email: 'victor@ced.com',
    permissions: [viewPermission],
  },
})

function renderUsers() {
  return renderWithProviders(<UsersPage />, {
    route: '/admin/users',
    user: makeUser({ permissions: ['users.manage'] }),
  })
}

function useDefaultHandlers() {
  server.use(
    usersHandler(makePaginated([admin, viewer])),
    rolesHandler(makePaginated([adminRole, viewerRole])),
  )
}

describe('UsersPage', () => {
  it('renders the user list with roles and actions', async () => {
    useDefaultHandlers()
    renderUsers()

    expect(await screen.findByText('Alice Admin')).toBeInTheDocument()
    expect(screen.getByText('Victor Viewer')).toBeInTheDocument()
    expect(screen.getByText('alice@ced.com')).toBeInTheDocument()

    const table = screen.getByRole('table')

    expect(within(table).getByText('Admin')).toBeInTheDocument()
    expect(within(table).getAllByRole('button', { name: /Deactivate/i })).toHaveLength(2)
    expect(within(table).getAllByRole('button', { name: /Edit/i })).toHaveLength(2)
  })

  it('opens the create user form', async () => {
    useDefaultHandlers()
    renderUsers()

    await screen.findByText('Alice Admin')
    await userEvent.click(screen.getByRole('button', { name: /Add user/i }))

    expect(await screen.findByLabelText('Full name')).toBeInTheDocument()

    const dialog = screen.getByRole('dialog')

    expect(within(dialog).getByLabelText('Role')).toBeInTheDocument()
    expect(within(dialog).getByLabelText('Password')).toBeInTheDocument()
  })

  it('edits a Viewer user permissions', async () => {
    useDefaultHandlers()
    server.use(
      userDetailHandler(viewer),
      permissionsHandler(makePaginated([viewPermission])),
    )

    renderUsers()

    const row = (await screen.findByText('Victor Viewer')).closest('tr')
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
})
