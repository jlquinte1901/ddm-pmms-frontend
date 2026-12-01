import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { AlertCircle, Download, FilePlus2, Upload } from 'lucide-react'
import { Alert, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useCurrentUser } from '@/shared/auth/useCurrentUser'
import { usePermission } from '@/shared/auth/usePermission'
import { getErrorMessage, isApiError } from '@/shared/api/errors'
import { applyServerErrors } from '@/shared/lib/applyServerErrors'
import { formatDate, formatDateTime } from '@/shared/lib/formatters'
import { PERMISSIONS } from '@/shared/lib/permissions'
import { useToast } from '@/shared/components/toast/toast-context'
import type { Document, Project } from '@/shared/types/api'
import { useDocumentCategories } from '@/features/ddm/documents/hooks/useDocumentCategories'
import { downloadProjectDocument } from '../api'
import {
  useAddProjectDocumentVersion,
  useCreateProjectDocument,
  useProjectDocuments,
} from '../hooks'
import {
  projectDocumentSchema,
  toProjectDocumentPayload,
  type ProjectDocumentFormValues,
} from '../schema'

const selectClassName =
  'h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:bg-input/30'

const DEFAULT_VALUES: ProjectDocumentFormValues = {
  category_id: '',
  title: '',
  document_date: '',
}

type ProjectDocumentsProps = {
  project: Project
}

export function ProjectDocuments({ project }: ProjectDocumentsProps) {
  const toast = useToast()
  const { data: currentUser } = useCurrentUser()
  const canManageOwn = usePermission(PERMISSIONS.PMMS_PROJECTS_MANAGE_OWN)
  const isOwner = currentUser?.id === project.assigned_pe_id
  const canUpload = isOwner && canManageOwn

  const documentsQuery = useProjectDocuments(project.id)
  const categoriesQuery = useDocumentCategories()
  const createDocument = useCreateProjectDocument(project.id)
  const addVersion = useAddProjectDocumentVersion(project.id)

  const [fileInputKey, setFileInputKey] = useState(0)
  const [file, setFile] = useState<File | null>(null)
  const [fileError, setFileError] = useState<string | null>(null)
  const [serverError, setServerError] = useState<string | null>(null)

  const [versionDocument, setVersionDocument] = useState<Document | null>(null)
  const [versionFile, setVersionFile] = useState<File | null>(null)
  const [versionNote, setVersionNote] = useState('')
  const [versionError, setVersionError] = useState<string | null>(null)

  const [downloadingId, setDownloadingId] = useState<number | null>(null)

  const form = useForm<ProjectDocumentFormValues>({
    resolver: zodResolver(projectDocumentSchema),
    defaultValues: DEFAULT_VALUES,
  })

  const submit = form.handleSubmit(async (values) => {
    setServerError(null)
    setFileError(null)

    if (file === null) {
      setFileError('Select a file to upload.')
      return
    }

    try {
      const document = await createDocument.mutateAsync({
        payload: toProjectDocumentPayload(values),
        file,
      })

      toast.success('Document uploaded', document.title)
      form.reset(DEFAULT_VALUES)
      setFile(null)
      setFileInputKey((key) => key + 1)
    } catch (error) {
      if (isApiError(error) && error.isValidationError) {
        const message = error.errors.file?.[0]

        if (message) {
          setFileError(message)
        }
      }

      applyServerErrors(form.setError, error, setServerError)
    }
  })

  async function handleDownload(document: Document) {
    setDownloadingId(document.id)

    try {
      const fallbackName =
        document.latest_version?.original_name ?? `${document.title}.pdf`
      await downloadProjectDocument(project.id, document.id, fallbackName)
      toast.success('Download started', fallbackName)
    } catch (error) {
      toast.error('Download failed', getErrorMessage(error))
    } finally {
      setDownloadingId(null)
    }
  }

  function openVersion(document: Document) {
    setVersionDocument(document)
    setVersionFile(null)
    setVersionNote('')
    setVersionError(null)
  }

  async function submitVersion() {
    setVersionError(null)

    if (versionDocument === null) {
      return
    }

    if (versionFile === null) {
      setVersionError('Select a file to upload.')
      return
    }

    try {
      const version = await addVersion.mutateAsync({
        documentId: versionDocument.id,
        file: versionFile,
        changeNote: versionNote.trim() === '' ? null : versionNote.trim(),
      })

      toast.success(
        'New version uploaded',
        `${versionDocument.title} \u00b7 v${version.version_number}`,
      )
      setVersionDocument(null)
    } catch (error) {
      setVersionError(getErrorMessage(error))
    }
  }

  const documents = documentsQuery.data ?? []
  const uploading = createDocument.isPending || form.formState.isSubmitting

  return (
    <section className="rounded-xl border bg-card">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b px-4 py-3">
        <div>
          <h2 className="text-sm font-semibold text-foreground">Documents</h2>
          <p className="text-xs text-muted-foreground">
            Supporting documents attached to this project.
          </p>
        </div>
        <Badge variant="outline">
          {documents.length} {documents.length === 1 ? 'document' : 'documents'}
        </Badge>
      </div>

      {canUpload ? (
        <form noValidate onSubmit={submit} className="border-b p-4">
          {serverError ? (
            <Alert variant="destructive" className="mb-3">
              <AlertCircle aria-hidden="true" />
              <AlertTitle>{serverError}</AlertTitle>
            </Alert>
          ) : null}

          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full text-sm">
              <thead className="bg-muted/60 text-left text-xs tracking-wide text-muted-foreground uppercase">
                <tr>
                  <th scope="col" className="px-3 py-2 font-medium">
                    Upload document
                  </th>
                  <th scope="col" className="px-3 py-2 font-medium">
                    Category
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr className="align-top">
                  <td className="space-y-2 px-3 py-3">
                    <div className="space-y-1">
                      <Label htmlFor="project-document-file">File</Label>
                      <Input
                        id="project-document-file"
                        key={fileInputKey}
                        type="file"
                        accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png"
                        aria-invalid={fileError !== null}
                        onChange={(event) => {
                          setFile(event.target.files?.[0] ?? null)
                          setFileError(null)
                        }}
                      />
                      {fileError ? (
                        <p role="alert" className="text-xs text-destructive">
                          {fileError}
                        </p>
                      ) : (
                        <p className="text-xs text-muted-foreground">
                          PDF, Word, Excel, PowerPoint, JPEG, or PNG up to 50 MB.
                        </p>
                      )}
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2">
                      <div className="space-y-1">
                        <Label htmlFor="project-document-title">Title</Label>
                        <Input
                          id="project-document-title"
                          autoComplete="off"
                          aria-invalid={
                            form.formState.errors.title !== undefined
                          }
                          {...form.register('title')}
                        />
                        {form.formState.errors.title?.message ? (
                          <p role="alert" className="text-xs text-destructive">
                            {form.formState.errors.title.message}
                          </p>
                        ) : null}
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="project-document-date">Date</Label>
                        <Input
                          id="project-document-date"
                          type="date"
                          {...form.register('document_date')}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="space-y-1 px-3 py-3">
                    <Label htmlFor="project-document-category">Category</Label>
                    <select
                      id="project-document-category"
                      className={selectClassName}
                      aria-invalid={
                        form.formState.errors.category_id !== undefined
                      }
                      {...form.register('category_id')}
                    >
                      <option value="">Select a category</option>
                      {(categoriesQuery.data?.data ?? []).map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                    {form.formState.errors.category_id?.message ? (
                      <p role="alert" className="text-xs text-destructive">
                        {form.formState.errors.category_id.message}
                      </p>
                    ) : (
                      <p className="text-xs text-muted-foreground">
                        Categories are maintained by the Data Management team.
                      </p>
                    )}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button type="submit" disabled={uploading}>
              <Upload aria-hidden="true" />
              {uploading ? 'Uploading\u2026' : 'Upload document'}
            </Button>
            <p className="text-xs text-muted-foreground">
              You can add a new version of a document you already uploaded.
            </p>
          </div>
        </form>
      ) : (
        <p className="border-b bg-muted/30 px-4 py-2 text-xs text-muted-foreground">
          Only the assigned Project Engineer can upload documents for this
          project.
        </p>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <caption className="sr-only">Project documents</caption>
          <thead className="bg-muted/60 text-left text-xs tracking-wide text-muted-foreground uppercase">
            <tr>
              <th scope="col" className="px-4 py-2 font-medium">
                Document
              </th>
              <th scope="col" className="px-4 py-2 font-medium">
                Category
              </th>
              <th scope="col" className="px-4 py-2 font-medium">
                Date
              </th>
              <th scope="col" className="px-4 py-2 font-medium">
                Version
              </th>
              <th scope="col" className="px-4 py-2 font-medium">
                Uploaded by
              </th>
              <th scope="col" className="px-4 py-2 text-right font-medium">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {documentsQuery.isPending ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-6 text-center text-muted-foreground"
                >
                  {'Loading documents\u2026'}
                </td>
              </tr>
            ) : documentsQuery.isError ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center">
                  <p className="text-sm text-destructive">
                    {getErrorMessage(documentsQuery.error)}
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-2"
                    onClick={() => void documentsQuery.refetch()}
                  >
                    Retry
                  </Button>
                </td>
              </tr>
            ) : documents.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-6 text-center text-muted-foreground"
                >
                  No documents have been uploaded for this project yet.
                </td>
              </tr>
            ) : (
              documents.map((document) => (
                <tr key={document.id} className="align-top">
                  <td className="px-4 py-3">
                    <p className="font-medium text-foreground">
                      {document.title}
                    </p>
                    {document.latest_version ? (
                      <p className="text-xs text-muted-foreground">
                        {document.latest_version.original_name}
                      </p>
                    ) : null}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {document.category?.name ?? '\u2014'}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                    {formatDate(document.document_date)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                    v{document.latest_version_number}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    <p>{document.creator?.full_name ?? '\u2014'}</p>
                    <p className="text-xs">
                      {formatDateTime(document.created_at)}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap justify-end gap-2">
                      {document.can_download ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={downloadingId === document.id}
                          onClick={() => void handleDownload(document)}
                        >
                          <Download aria-hidden="true" />
                          {downloadingId === document.id
                            ? 'Downloading\u2026'
                            : 'Download'}
                        </Button>
                      ) : null}
                      {canUpload ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => openVersion(document)}
                        >
                          <FilePlus2 aria-hidden="true" />
                          New version
                        </Button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {versionDocument ? (
        <div className="border-t p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-foreground">
                New version of {versionDocument.title}
              </h3>
              <p className="text-xs text-muted-foreground">
                Current version: v{versionDocument.latest_version_number}. The
                previous versions are kept.
              </p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setVersionDocument(null)}
              disabled={addVersion.isPending}
            >
              Cancel
            </Button>
          </div>

          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <div className="space-y-1">
              <Label htmlFor="project-document-version-file">File</Label>
              <Input
                id="project-document-version-file"
                type="file"
                accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png"
                aria-invalid={versionError !== null}
                onChange={(event) =>
                  setVersionFile(event.target.files?.[0] ?? null)
                }
              />
              {versionError ? (
                <p role="alert" className="text-xs text-destructive">
                  {versionError}
                </p>
              ) : null}
            </div>
            <div className="space-y-1">
              <Label htmlFor="project-document-version-note">Change note</Label>
              <Input
                id="project-document-version-note"
                value={versionNote}
                placeholder="What changed in this version?"
                onChange={(event) => setVersionNote(event.target.value)}
              />
            </div>
          </div>

          <Button
            type="button"
            className="mt-3"
            disabled={addVersion.isPending}
            onClick={() => void submitVersion()}
          >
            <Upload aria-hidden="true" />
            {addVersion.isPending ? 'Uploading\u2026' : 'Upload version'}
          </Button>
        </div>
      ) : null}
    </section>
  )
}
