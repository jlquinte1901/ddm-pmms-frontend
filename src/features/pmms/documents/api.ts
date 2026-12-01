import { apiClient } from '@/shared/api/client'
import type { Document, DocumentVersion } from '@/shared/types/api'
import type { DocumentPayload } from '@/features/ddm/documents/types'

function appendIfPresent(
  form: FormData,
  key: string,
  value: string | null,
): void {
  if (value !== null && value.trim() !== '') {
    form.append(key, value)
  }
}

export async function fetchProjectDocuments(
  projectId: number,
  signal?: AbortSignal,
): Promise<Document[]> {
  const { data } = await apiClient.get<{ data: Document[] }>(
    `/pmms/projects/${projectId}/documents`,
    { signal },
  )

  return data.data
}

export async function createProjectDocument(
  projectId: number,
  payload: DocumentPayload,
  file: File,
): Promise<Document> {
  const form = new FormData()
  form.append('category_id', String(payload.category_id))
  form.append('title', payload.title)
  appendIfPresent(form, 'reference_no', payload.reference_no)
  appendIfPresent(form, 'document_date', payload.document_date)
  appendIfPresent(form, 'description', payload.description)
  appendIfPresent(form, 'remarks', payload.remarks)
  appendIfPresent(form, 'access_level', payload.access_level)
  form.append('file', file)

  const { data } = await apiClient.post<{ data: Document }>(
    `/pmms/projects/${projectId}/documents`,
    form,
  )

  return data.data
}

export async function addProjectDocumentVersion(
  projectId: number,
  documentId: number,
  file: File,
  changeNote: string | null,
): Promise<DocumentVersion> {
  const form = new FormData()
  form.append('file', file)

  if (changeNote !== null && changeNote.trim() !== '') {
    form.append('change_note', changeNote)
  }

  const { data } = await apiClient.post<{ data: DocumentVersion }>(
    `/pmms/projects/${projectId}/documents/${documentId}/versions`,
    form,
  )

  return data.data
}

function filenameFromDisposition(disposition: unknown): string | null {
  if (typeof disposition !== 'string') {
    return null
  }

  const utf8 = /filename\*=UTF-8''([^;]+)/i.exec(disposition)

  if (utf8?.[1]) {
    try {
      return decodeURIComponent(utf8[1])
    } catch {
      return utf8[1]
    }
  }

  const quoted = /filename="?([^";]+)"?/i.exec(disposition)

  return quoted?.[1] ?? null
}

export async function downloadProjectDocument(
  projectId: number,
  documentId: number,
  fallbackName: string,
): Promise<void> {
  const response = await apiClient.get<Blob>(
    `/pmms/projects/${projectId}/documents/${documentId}/download`,
    { responseType: 'blob' },
  )
  const filename =
    filenameFromDisposition(response.headers['content-disposition']) ??
    fallbackName
  const url = URL.createObjectURL(response.data)
  const link = document.createElement('a')

  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
