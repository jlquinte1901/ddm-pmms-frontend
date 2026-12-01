import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { DocumentPayload } from '@/features/ddm/documents/types'
import {
  addProjectDocumentVersion,
  createProjectDocument,
  fetchProjectDocuments,
} from './api'

export const projectDocumentKeys = {
  list: (projectId: number) =>
    ['pmms', 'projects', projectId, 'documents'] as const,
}

function useInvalidateProjectDocuments(projectId: number) {
  const queryClient = useQueryClient()

  return () => {
    void queryClient.invalidateQueries({
      queryKey: projectDocumentKeys.list(projectId),
    })
    // Admin/Super Admin see project documents in the DDM list too.
    void queryClient.invalidateQueries({ queryKey: ['ddm'] })
  }
}

export function useProjectDocuments(projectId: number) {
  return useQuery({
    queryKey: projectDocumentKeys.list(projectId),
    queryFn: ({ signal }) => fetchProjectDocuments(projectId, signal),
    enabled: Number.isInteger(projectId) && projectId > 0,
  })
}

export function useCreateProjectDocument(projectId: number) {
  const invalidate = useInvalidateProjectDocuments(projectId)

  return useMutation({
    mutationFn: ({ payload, file }: { payload: DocumentPayload; file: File }) =>
      createProjectDocument(projectId, payload, file),
    onSuccess: invalidate,
  })
}

export function useAddProjectDocumentVersion(projectId: number) {
  const invalidate = useInvalidateProjectDocuments(projectId)

  return useMutation({
    mutationFn: ({
      documentId,
      file,
      changeNote,
    }: {
      documentId: number
      file: File
      changeNote: string | null
    }) => addProjectDocumentVersion(projectId, documentId, file, changeNote),
    onSuccess: invalidate,
  })
}
