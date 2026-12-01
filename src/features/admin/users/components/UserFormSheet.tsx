import { useState, type ReactNode } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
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
import type { Role } from '@/shared/types/api'
import { useCreateUser, useUpdateUser } from '../hooks'
import {
  createUserSchema,
  toCreateUserPayload,
  toUpdateUserPayload,
  updateUserSchema,
  type CreateUserFormValues,
} from '../schemas'
import type { AdminUser } from '../types'

const selectClassName =
  'h-8 w-full rounded-lg border border-input bg-transparent px-2 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:bg-input/30'

const EMPTY_VALUES: CreateUserFormValues = {
  full_name: '',
  email: '',
  role_id: '',
  section: '',
  password: '',
  password_confirmation: '',
}

type FieldProps = {
  id: keyof CreateUserFormValues
  label: string
  error?: string
  hint?: string
  required?: boolean
  className?: string
  children: ReactNode
}

function Field({
  id,
  label,
  error,
  hint,
  required = false,
  className,
  children,
}: FieldProps) {
  return (
    <div className={className ? `space-y-1.5 ${className}` : 'space-y-1.5'}>
      <div className="flex items-center gap-1">
        <Label htmlFor={id}>{label}</Label>
        {required ? (
          <span className="text-destructive" aria-hidden="true">
            *
          </span>
        ) : null}
      </div>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  )
}

type UserFormSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  user: AdminUser | null
  roles: Role[]
}

export function UserFormSheet({
  open,
  onOpenChange,
  user,
  roles,
}: UserFormSheetProps) {
  const toast = useToast()
  const createUser = useCreateUser()
  const updateUser = useUpdateUser()
  const [serverError, setServerError] = useState<string | null>(null)

  const form = useForm<CreateUserFormValues>({
    resolver: zodResolver(user ? updateUserSchema : createUserSchema),
    defaultValues: user
      ? {
          full_name: user.full_name,
          email: user.email,
          role_id: user.role ? String(user.role.id) : '',
          section: user.section ?? '',
          password: '',
          password_confirmation: '',
        }
      : EMPTY_VALUES,
  })

  const submit = form.handleSubmit(async (values) => {
    setServerError(null)

    try {
      if (user) {
        await updateUser.mutateAsync({
          userId: user.id,
          payload: toUpdateUserPayload(values),
        })
        toast.success('User updated', user.full_name)
      } else {
        await createUser.mutateAsync(toCreateUserPayload(values))
        toast.success('User created', values.full_name.trim())
      }

      onOpenChange(false)
    } catch (error) {
      applyServerErrors(form.setError, error, setServerError)
    }
  })

  function fieldError(name: keyof CreateUserFormValues): string | undefined {
    return form.formState.errors[name]?.message
  }

  const submitting = createUser.isPending || updateUser.isPending

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>{user ? 'Edit user' : 'Add user'}</SheetTitle>
          <SheetDescription>
            {user
              ? 'Update the account details. Leave the password blank to keep it unchanged.'
              : 'Create a new account and assign its role.'}
          </SheetDescription>
        </SheetHeader>

        <form noValidate onSubmit={submit} className="space-y-4 px-4 pb-6">
          {serverError ? (
            <Alert variant="destructive">
              <AlertCircle aria-hidden="true" />
              <AlertTitle>{serverError}</AlertTitle>
            </Alert>
          ) : null}

          <Field
            id="full_name"
            label="Full name"
            required
            error={fieldError('full_name')}
          >
            <Input
              id="full_name"
              autoComplete="name"
              aria-invalid={fieldError('full_name') !== undefined}
              {...form.register('full_name')}
            />
          </Field>

          <Field id="email" label="Email" required error={fieldError('email')}>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              aria-invalid={fieldError('email') !== undefined}
              {...form.register('email')}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              id="role_id"
              label="Role"
              required
              error={fieldError('role_id')}
            >
              <select
                id="role_id"
                className={selectClassName}
                aria-invalid={fieldError('role_id') !== undefined}
                {...form.register('role_id')}
              >
                <option value="">Select a role</option>
                {roles.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.label}
                  </option>
                ))}
              </select>
            </Field>

            <Field
              id="section"
              label="Section"
              error={fieldError('section')}
            >
              <Input
                id="section"
                autoComplete="organization"
                {...form.register('section')}
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              id="password"
              label="Password"
              required={!user}
              error={fieldError('password')}
              hint={user ? 'Leave blank to keep the current password.' : undefined}
            >
              <Input
                id="password"
                type="password"
                autoComplete="new-password"
                aria-invalid={fieldError('password') !== undefined}
                {...form.register('password')}
              />
            </Field>

            <Field
              id="password_confirmation"
              label="Confirm password"
              required={!user}
              error={fieldError('password_confirmation')}
            >
              <Input
                id="password_confirmation"
                type="password"
                autoComplete="new-password"
                aria-invalid={
                  fieldError('password_confirmation') !== undefined
                }
                {...form.register('password_confirmation')}
              />
            </Field>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <Button type="submit" disabled={submitting}>
              <Save aria-hidden="true" />
              {submitting
                ? 'Saving\u2026'
                : user
                  ? 'Save changes'
                  : 'Create user'}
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
