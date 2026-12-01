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
import {
  usePermissionsCatalog,
  useSyncUserPermissions,
  useUser,
} from '../hooks'
import type { AdminUser } from '../types'

const MODULE_LABELS: Record<string, string> = {
  shared: 'Shared',
  ddm: 'DDM',
  pmms: 'PMMS',
}

type UserPermissionsSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  user: AdminUser
}

export function UserPermissionsSheet({
  open,
  onOpenChange,
  user,
}: UserPermissionsSheetProps) {
  const toast = useToast()
  const detail = useUser(user.id, open)
  const catalog = usePermissionsCatalog(open)
  const sync = useSyncUserPermissions()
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
        userId: user.id,
        permissionIds: [...selected],
      })
      toast.success('Permissions updated', user.full_name)
      onOpenChange(false)
    } catch (syncError) {
      setError(getErrorMessage(syncError))
    }
  }

  const grouped = (catalog.data?.data ?? []).reduce<
    Record<string, { id: number; name: string }[]>
  >((groups, permission) => {
    const key = permission.module || 'shared'

    groups[key] = groups[key] ?? []
    groups[key].push({ id: permission.id, name: permission.name })

    return groups
  }, {})

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>User permissions</SheetTitle>
          <SheetDescription>
            Direct permissions for {user.full_name}. The Viewer role grants none
            by default, so these are the user&apos;s effective permissions.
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

          {!catalog.isPending && !catalog.isError
            ? Object.entries(grouped).map(([module, permissions]) => (
                <fieldset key={module} className="rounded-lg border p-3">
                  <legend className="px-1 text-sm font-medium text-foreground">
                    {MODULE_LABELS[module] ?? module}
                  </legend>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    {permissions.map((permission) => (
                      <label
                        key={permission.id}
                        className="flex items-start gap-2 text-sm text-foreground"
                      >
                        <input
                          type="checkbox"
                          className="mt-0.5 size-4 rounded border-input"
                          checked={selected.has(permission.id)}
                          onChange={(event) =>
                            toggle(permission.id, event.target.checked)
                          }
                        />
                        <span className="font-mono text-xs break-all">
                          {permission.name}
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              ))
            : null}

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
