import { useState } from 'react'
import { AlertCircle, Save } from 'lucide-react'
import { Alert, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { getErrorMessage } from '@/shared/api/errors'
import { useToast } from '@/shared/components/toast/toast-context'
import type { Role } from '@/shared/types/api'
import { usePermissionsCatalog } from '../../users/hooks'
import { useRole, useSyncRolePermissions } from '../hooks'
import { PermissionChecklist } from './PermissionChecklist'

type RolePermissionsSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  role: Role
}

export function RolePermissionsSheet({
  open,
  onOpenChange,
  role,
}: RolePermissionsSheetProps) {
  const toast = useToast()
  const detail = useRole(role.id, open)
  const catalog = usePermissionsCatalog(open)
  const sync = useSyncRolePermissions()
  const [selection, setSelection] = useState<Set<number> | null>(null)
  const [error, setError] = useState<string | null>(null)

  const initialIds = (detail.data?.permissions ?? []).map(
    (permission) => permission.id,
  )
  const selected = selection ?? new Set(initialIds)

  function toggle(permissionId: number, checked: boolean) {
    setSelection((previous) => {
      const next = new Set(previous ?? initialIds)

      if (checked) {
        next.add(permissionId)
      } else {
        next.delete(permissionId)
      }

      return next
    })
  }

  async function submit() {
    setError(null)

    try {
      await sync.mutateAsync({
        roleId: role.id,
        permissionIds: [...selected],
      })
      toast.success('Role permissions updated', role.label)
      onOpenChange(false)
    } catch (syncError) {
      setError(getErrorMessage(syncError))
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>Role permissions</SheetTitle>
          <SheetDescription>
            Choose what {role.label} grants. System roles can have their
            permissions changed but cannot be renamed or deleted.
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-4 px-4 pb-6">
          {error ? (
            <Alert variant="destructive">
              <AlertCircle aria-hidden="true" />
              <AlertTitle>{error}</AlertTitle>
            </Alert>
          ) : null}

          {detail.isPending || catalog.isPending ? (
            <p className="text-sm text-muted-foreground">
              Loading permissions&hellip;
            </p>
          ) : null}

          {detail.isError ? (
            <p className="text-sm text-destructive">
              {getErrorMessage(detail.error)}
            </p>
          ) : null}

          {catalog.isError ? (
            <p className="text-sm text-destructive">
              {getErrorMessage(catalog.error)}
            </p>
          ) : null}

          {!catalog.isPending && !catalog.isError ? (
            <PermissionChecklist
              permissions={catalog.data?.data ?? []}
              selected={selected}
              onToggle={toggle}
            />
          ) : null}

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              disabled={sync.isPending || detail.isPending}
              onClick={() => void submit()}
            >
              <Save aria-hidden="true" />
              {sync.isPending ? 'Saving\u2026' : 'Save permissions'}
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={sync.isPending}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
