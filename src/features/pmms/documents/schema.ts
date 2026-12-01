import { z } from 'zod'
import type { DocumentPayload } from '@/features/ddm/documents/types'

export const projectDocumentSchema = z.object({
  category_id: z.string().trim().min(1, 'Select a document category.'),
  title: z
    .string()
    .trim()
    .min(1, 'Title is required.')
    .max(255, 'Title must be 255 characters or fewer.'),
  document_date: z.string().trim(),
})

export type ProjectDocumentFormValues = z.infer<typeof projectDocumentSchema>

export function toProjectDocumentPayload(
  values: ProjectDocumentFormValues,
): DocumentPayload {
  const date = values.document_date.trim()

  return {
    category_id: Number(values.category_id),
    title: values.title.trim(),
    reference_no: null,
    document_date: date === '' ? null : date,
    description: null,
    remarks: null,
    access_level: null,
  }
}
