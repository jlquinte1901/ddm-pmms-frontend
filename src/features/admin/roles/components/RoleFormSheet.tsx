import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { AlertCircle, Save } from 'lucide-react'
import { Alert, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { applyServerErrors } from '@/shared/lib/applyServerErrors'
import { useToast } from '@/shared/components/toast/toast-context'
import type { Permission, Role } from '@/shared/types/api'
import { useCreateRole, useUpdateRole } from '../hooks'
import { PermissionChecklist } from './PermissionChecklist'

const roleSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Role name is required.')
    .max(50, 'Role name must be 50 characters or fewer.')
    .regex(
      /^[A-Za-z0-9_-]+$/,
      'Use letters, numbers, dashes, or underscores only.',
    ),
})

type RoleFormValues = z.infer<typeof roleSchema>

type RoleFormSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  role: Role | null
  permissions: Permission[]
}

export function RoleFormSheet({
  open,
  onOpenChange,
  role,
  permissions,
}: RoleFormSheetProps) {
  const toast = useToast()
  const createRole = useCreateRole()
  const updateRole = useUpdateRole()
  const [serverError, setServerError] = useState<string | null>(null)
  const [selected, setSelected] = useState<Set<number>>(new Set())

  const form = useForm<RoleFormValues>({
    resolver: zodResolver(roleSchema),
    defaultValues: { name: role?.name ?? '' },
  })

  function toggle(permissionId: number, checked: boolean) {
    setSelected((previous) => {
      const next = new Set(previous)

      if (checked) {
        next.add(permissionId)
      } else {
        next.delete(permissionId)
      }

      return next
    })
  }

  const submit = form.handleSubmit(async (values) => {
    setServerError(null)

    try {
      if (role) {
        await updateRole.mutateAsync({
          roleId: role.id,
          payload: { name: values.name.trim() },
        })
        toast.success('Role updated', values.name.trim())
      } else {
        await createRole.mutateAsync({
          name: values.name.trim(),
          permissions: [...selected],
        })
        toast.success('Role created', values.name.trim())
      }

      onOpenChange(false)
    } catch (error) {
      applyServerErrors(form.setError, error, setServerError)
    }
  })

  const nameError = form.formState.errors.name?.message
  const submitting = createRole.isPending || updateRole.isPending

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>{role ? 'Edit role' : 'Add role'}</SheetTitle>
          <SheetDescription>
            {role
              ? 'Custom roles can be renamed. Use the Permissions action to change what the role grants.'
              : 'Create a custom role and choose its permissions.'}
          </SheetDescription>
        </SheetHeader>

        <form noValidate onSubmit={submit} className="space-y-4 px-4 pb-6">
          {serverError ? (
            <Alert variant="destructive">
              <AlertCircle aria-hidden="true" />
              <AlertTitle>{serverError}</AlertTitle>
            </Alert>
          ) : null}

          <div className="space-y-1.5">
            <Label htmlFor="role-name">Name</Label>
            <Input
              id="role-name"
              autoComplete="off"
              placeholder="report_auditor"
              aria-invalid={nameError !== undefined}
              {...form.register('name')}
            />
            {nameError ? (
              <p role="alert" className="text-sm text-destructive">
                {nameError}
              </p>
            ) : (
              <p className="text-xs text-muted-foreground">
                Letters, numbers, dashes, and underscores only.
              </p>
            )}
          </div>

          {!role ? (
            <div className="space-y-2">
              <h2 className="text-sm font-semibold text-foreground">
                Permissions
              </h2>
              <PermissionChecklist
                permissions={permissions}
                selected={selected}
                onToggle={toggle}
              />
            </div>
          ) : null}

          <div className="flex flex-wrap gap-2 pt-2">
            <Button type="submit" disabled={submitting}>
              <Save aria-hidden="true" />
              {submitting
                ? 'Saving\u2026'
                : role
                  ? 'Save changes'
                  : 'Create role'}
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={submitting}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  )
}
