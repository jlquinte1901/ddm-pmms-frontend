import { useState } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { PageHeader } from '@/shared/components/PageHeader'
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '@/shared/components/states'
import { useToast } from '@/shared/components/toast/toast-context'
import { getErrorMessage } from '@/shared/api/errors'
import type { Role } from '@/shared/types/api'
import { usePermissionsCatalog, useRoles } from '../../users/hooks'
import { RoleFormSheet } from '../components/RoleFormSheet'
import { RolePermissionsSheet } from '../components/RolePermissionsSheet'
import { RolesTable } from '../components/RolesTable'
import { useDeleteRole } from '../hooks'

export function RolesPage() {
  const toast = useToast()
  const rolesQuery = useRoles()
  const permissionsQuery = usePermissionsCatalog()
  const deleteRole = useDeleteRole()

  const [busyId, setBusyId] = useState<number | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [editingRole, setEditingRole] = useState<Role | null>(null)
  const [permissionsRole, setPermissionsRole] = useState<Role | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Role | null>(null)

  const roles = rolesQuery.data?.data ?? []

  function openCreate() {
    setEditingRole(null)
    setFormOpen(true)
  }

  function openEdit(role: Role) {
    setEditingRole(role)
    setFormOpen(true)
  }

  async function confirmDelete() {
    if (!deleteTarget) {
      return
    }

    setBusyId(deleteTarget.id)

    try {
      await deleteRole.mutateAsync(deleteTarget.id)
      toast.success('Role deleted', deleteTarget.label)
      setDeleteTarget(null)
    } catch (error) {
      toast.error('Role could not be deleted', getErrorMessage(error))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Roles and permissions"
        description="The registered roles and the permissions each one grants."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {rolesQuery.data ? (
              <p className="text-xs text-muted-foreground">
                {rolesQuery.data.meta.total.toLocaleString('en-US')}{' '}
                {rolesQuery.data.meta.total === 1 ? 'role' : 'roles'}
              </p>
            ) : null}
            <Button type="button" onClick={openCreate}>
              <Plus aria-hidden="true" />
              Add role
            </Button>
          </div>
        }
      />

      {rolesQuery.isPending ? (
        <LoadingState variant="table" label="Loading roles" />
      ) : null}

      {rolesQuery.isError ? (
        <ErrorState
          error={rolesQuery.error}
          title="Roles could not be loaded"
          onRetry={() => void rolesQuery.refetch()}
        />
      ) : null}

      {rolesQuery.data && roles.length === 0 ? (
        <EmptyState
          title="No roles found"
          description="Roles appear here once they are created."
        />
      ) : null}

      {roles.length > 0 ? (
        <RolesTable
          roles={roles}
          busyId={busyId}
          onPermissions={setPermissionsRole}
          onEdit={openEdit}
          onDelete={setDeleteTarget}
        />
      ) : null}

      {formOpen ? (
        <RoleFormSheet
          key={editingRole?.id ?? 'new'}
          open
          onOpenChange={(open) => {
            setFormOpen(open)

            if (!open) {
              setEditingRole(null)
            }
          }}
          role={editingRole}
          permissions={permissionsQuery.data?.data ?? []}
        />
      ) : null}

      {permissionsRole ? (
        <RolePermissionsSheet
          open
          onOpenChange={(open) => {
            if (!open) {
              setPermissionsRole(null)
            }
          }}
          role={permissionsRole}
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
            <SheetTitle>Delete role</SheetTitle>
            <SheetDescription>
              {deleteTarget
                ? `${deleteTarget.label} will be deleted. A role that is still assigned to users cannot be deleted.`
                : ''}
            </SheetDescription>
          </SheetHeader>

          <div className="flex flex-wrap gap-2 px-4 pb-6">
            <Button
              type="button"
              variant="destructive"
              disabled={deleteRole.isPending}
              onClick={() => void confirmDelete()}
            >
              {deleteRole.isPending ? 'Deleting\u2026' : 'Delete role'}
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={deleteRole.isPending}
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
