import { useState, type FormEvent } from 'react'
import { Plus, SlidersHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { PageHeader } from '@/shared/components/PageHeader'
import { Pagination } from '@/shared/components/Pagination'
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '@/shared/components/states'
import { useToast } from '@/shared/components/toast/toast-context'
import { useCurrentUser } from '@/shared/auth/useCurrentUser'
import { getErrorMessage } from '@/shared/api/errors'
import { useUrlFilters } from '@/shared/hooks/useUrlFilters'
import { UsersTable } from '../components/UsersTable'
import { UserFormSheet } from '../components/UserFormSheet'
import { UserPermissionsSheet } from '../components/UserPermissionsSheet'
import {
  useActivateUser,
  useDeactivateUser,
  useDeleteUser,
  useRestoreUser,
  useRoles,
  useUsers,
} from '../hooks'
import { toUserListParams } from '../params'
import type { AdminUser } from '../types'

const selectClassName =
  'h-8 rounded-lg border border-input bg-transparent px-2 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30'

const labelClassName = 'block text-xs font-medium text-muted-foreground'

export function UsersPage() {
  const toast = useToast()
  const { data: currentUser } = useCurrentUser()
  const {
    filters,
    setFilters,
    clearFilters,
    hasFilters,
    page,
    perPage,
    setPage,
  } = useUrlFilters()

  const params = toUserListParams(filters, page, perPage)
  const { data, isPending, isError, error, refetch } = useUsers(params)
  const rolesQuery = useRoles()
  const roles = rolesQuery.data?.data ?? []

  const activate = useActivateUser()
  const deactivate = useDeactivateUser()
  const deleteMutation = useDeleteUser()
  const restore = useRestoreUser()

  const [busyId, setBusyId] = useState<number | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null)
  const [permissionsUser, setPermissionsUser] = useState<AdminUser | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<AdminUser | null>(null)

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const value = new FormData(event.currentTarget).get('search')

    setFilters({
      search: typeof value === 'string' ? value.trim() : null,
    })
  }

  function openCreate() {
    setEditingUser(null)
    setFormOpen(true)
  }

  function openEdit(user: AdminUser) {
    setEditingUser(user)
    setFormOpen(true)
  }

  async function toggleActive(user: AdminUser) {
    setBusyId(user.id)

    try {
      if (user.is_active) {
        await deactivate.mutateAsync(user.id)
        toast.success('User deactivated', user.full_name)
      } else {
        await activate.mutateAsync(user.id)
        toast.success('User activated', user.full_name)
      }
    } catch (actionError) {
      toast.error('User could not be updated', getErrorMessage(actionError))
    } finally {
      setBusyId(null)
    }
  }

  async function handleRestore(user: AdminUser) {
    setBusyId(user.id)

    try {
      await restore.mutateAsync(user.id)
      toast.success('User restored', user.full_name)
    } catch (actionError) {
      toast.error('User could not be restored', getErrorMessage(actionError))
    } finally {
      setBusyId(null)
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) {
      return
    }

    setBusyId(deleteTarget.id)

    try {
      await deleteMutation.mutateAsync(deleteTarget.id)
      toast.success('User deleted', 'The account has been soft-deleted.')
      setDeleteTarget(null)
    } catch (actionError) {
      toast.error('User could not be deleted', getErrorMessage(actionError))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Users"
        description="Account administration, role assignment, and per-user access."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {data ? (
              <p className="text-xs text-muted-foreground">
                {data.meta.total.toLocaleString('en-US')}{' '}
                {data.meta.total === 1 ? 'user' : 'users'} in scope
              </p>
            ) : null}
            <Button type="button" onClick={openCreate}>
              <Plus aria-hidden="true" />
              Add user
            </Button>
          </div>
        }
      />

      <section aria-label="User filters" className="rounded-xl border bg-card p-4">
        <div className="flex flex-wrap items-end gap-3">
          <form
            role="search"
            onSubmit={handleSearch}
            className="flex min-w-[240px] flex-1 items-center gap-2"
          >
            <label htmlFor="user-search" className="sr-only">
              Search users
            </label>
            <Input
              key={filters.search ?? ''}
              id="user-search"
              name="search"
              type="search"
              defaultValue={filters.search ?? ''}
              placeholder="Search name or email"
            />
            <Button type="submit" variant="outline">
              Search
            </Button>
          </form>

          <div className="space-y-1">
            <label htmlFor="user-role" className={labelClassName}>
              Role
            </label>
            <select
              id="user-role"
              className={selectClassName}
              value={filters.role_id ?? ''}
              onChange={(event) =>
                setFilters({ role_id: event.target.value || null })
              }
            >
              <option value="">All roles</option>
              {roles.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label htmlFor="user-status" className={labelClassName}>
              Status
            </label>
            <select
              id="user-status"
              className={selectClassName}
              value={filters.is_active ?? ''}
              onChange={(event) =>
                setFilters({ is_active: event.target.value || null })
              }
            >
              <option value="">All statuses</option>
              <option value="1">Active</option>
              <option value="0">Inactive</option>
            </select>
          </div>

          <label className="flex items-center gap-2 pb-1 text-sm text-foreground">
            <input
              type="checkbox"
              className="size-4 rounded border-input"
              checked={filters.trashed === '1'}
              onChange={(event) =>
                setFilters({ trashed: event.target.checked ? '1' : null })
              }
            />
            Deleted only
          </label>

          {hasFilters ? (
            <Button type="button" variant="ghost" onClick={clearFilters}>
              <SlidersHorizontal aria-hidden="true" />
              Clear filters
            </Button>
          ) : null}
        </div>
      </section>

      {isPending ? <LoadingState variant="table" label="Loading users" /> : null}

      {isError ? (
        <ErrorState
          error={error}
          title="Users could not be loaded"
          onRetry={() => void refetch()}
        />
      ) : null}

      {data && data.data.length === 0 ? (
        <EmptyState
          title="No users match these filters"
          description={
            hasFilters
              ? 'Adjust or clear the filters to see other accounts.'
              : 'Accounts appear here once users are created.'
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
          <UsersTable
            users={data.data}
            currentUserId={currentUser?.id}
            busyId={busyId}
            onEdit={openEdit}
            onPermissions={setPermissionsUser}
            onToggleActive={(user) => void toggleActive(user)}
            onDelete={setDeleteTarget}
            onRestore={(user) => void handleRestore(user)}
          />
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

      {formOpen ? (
        <UserFormSheet
          key={editingUser?.id ?? 'new'}
          open
          onOpenChange={(open) => {
            setFormOpen(open)

            if (!open) {
              setEditingUser(null)
            }
          }}
          user={editingUser}
          roles={roles}
        />
      ) : null}

      {permissionsUser ? (
        <UserPermissionsSheet
          open
          onOpenChange={(open) => {
            if (!open) {
              setPermissionsUser(null)
            }
          }}
          user={permissionsUser}
        />
      ) : null}

      <Sheet
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) {
            setDeleteTarget(null)
          }
        }}
      >
        <SheetContent side="right" className="w-full sm:max-w-md">
          <SheetHeader>
            <SheetTitle>Delete user</SheetTitle>
            <SheetDescription>
              {deleteTarget
                ? `${deleteTarget.full_name} will be soft-deleted and signed out. The account can be restored later.`
                : ''}
            </SheetDescription>
          </SheetHeader>

          <div className="flex flex-wrap gap-2 px-4 pb-6">
            <Button
              type="button"
              variant="destructive"
              disabled={deleteMutation.isPending}
              onClick={() => void confirmDelete()}
            >
              {deleteMutation.isPending ? 'Deleting\u2026' : 'Delete user'}
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={deleteMutation.isPending}
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
