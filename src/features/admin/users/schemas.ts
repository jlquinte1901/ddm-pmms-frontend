import { z } from 'zod'
import type {
  CreateUserPayload,
  UpdateUserPayload,
} from './types'

const base = z.object({
  full_name: z
    .string()
    .trim()
    .min(1, 'Full name is required.')
    .max(255, 'Full name must be 255 characters or fewer.'),
  email: z
    .string()
    .trim()
    .min(1, 'Email is required.')
    .email('Enter a valid email address.')
    .max(255, 'Email must be 255 characters or fewer.'),
  role_id: z.string().trim().min(1, 'Select a role.'),
  section: z
    .string()
    .trim()
    .max(100, 'Section must be 100 characters or fewer.'),
})

const MIN_PASSWORD = 12

export const createUserSchema = base
  .extend({
    password: z
      .string()
      .min(
        MIN_PASSWORD,
        `Password must be at least ${MIN_PASSWORD} characters.`,
      ),
    password_confirmation: z.string(),
  })
  .refine((values) => values.password === values.password_confirmation, {
    message: 'Passwords do not match.',
    path: ['password_confirmation'],
  })

export const updateUserSchema = base
  .extend({
    password: z.string(),
    password_confirmation: z.string(),
  })
  .refine(
    (values) =>
      values.password === '' || values.password.length >= MIN_PASSWORD,
    {
      message: `Password must be at least ${MIN_PASSWORD} characters.`,
      path: ['password'],
    },
  )
  .refine((values) => values.password === values.password_confirmation, {
    message: 'Passwords do not match.',
    path: ['password_confirmation'],
  })

export type CreateUserFormValues = z.infer<typeof createUserSchema>
export type UpdateUserFormValues = z.infer<typeof updateUserSchema>

function nullable(value: string): string | null {
  const trimmed = value.trim()

  return trimmed === '' ? null : trimmed
}

export function toCreateUserPayload(
  values: CreateUserFormValues,
): CreateUserPayload {
  return {
    full_name: values.full_name.trim(),
    email: values.email.trim(),
    role_id: Number(values.role_id),
    section: nullable(values.section),
    password: values.password,
    password_confirmation: values.password_confirmation,
  }
}

export function toUpdateUserPayload(
  values: UpdateUserFormValues,
): UpdateUserPayload {
  const payload: UpdateUserPayload = {
    full_name: values.full_name.trim(),
    email: values.email.trim(),
    role_id: Number(values.role_id),
    section: nullable(values.section),
  }

  if (values.password !== '') {
    payload.password = values.password
    payload.password_confirmation = values.password_confirmation
  }

  return payload
}
