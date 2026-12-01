import type { ReactNode } from 'react'
import { Badge } from '@/components/ui/badge'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { formatDateTime } from '@/shared/lib/formatters'
import type { AuditLogEntry } from '../types'

function formatJson(value: Record<string, unknown> | null): string | null {
  if (value === null || Object.keys(value).length === 0) {
    return null
  }

  try {
    return JSON.stringify(value, null, 2)
  } catch {
    return String(value)
  }
}

function JsonBlock({
  label,
  value,
}: {
  label: string
  value: Record<string, unknown> | null
}) {
  const formatted = formatJson(value)

  return (
    <div className="space-y-1.5">
      <h3 className="text-sm font-semibold text-foreground">{label}</h3>
      {formatted ? (
        <pre className="max-h-72 overflow-auto rounded-lg border bg-muted/30 p-3 text-xs text-foreground">
          {formatted}
        </pre>
      ) : (
        <p className="text-sm text-muted-foreground">No values recorded.</p>
      )}
    </div>
  )
}

function DetailRow({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <div className="grid grid-cols-[7rem_1fr] gap-2 py-1.5 text-sm">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 break-words text-foreground">{children}</dd>
    </div>
  )
}

type AuditLogDetailSheetProps = {
  entry: AuditLogEntry | null
  onOpenChange: (open: boolean) => void
}

export function AuditLogDetailSheet({
  entry,
  onOpenChange,
}: AuditLogDetailSheetProps) {
  const target =
    entry?.auditable_type != null
      ? `${entry.auditable_type.split('\\').pop()}${
          entry.auditable_id != null ? ` #${entry.auditable_id}` : ''
        }`
      : null

  return (
    <Sheet open={entry !== null} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-xl">
        <SheetHeader>
          <SheetTitle>Audit entry</SheetTitle>
          <SheetDescription>
            {entry
              ? `${entry.action} recorded ${formatDateTime(entry.created_at)}`
              : ''}
          </SheetDescription>
        </SheetHeader>

        {entry ? (
          <div className="space-y-5 px-4 pb-6">
            <dl className="divide-y rounded-lg border px-3 py-1">
              <DetailRow label="Module">
                <Badge variant="outline">{entry.module}</Badge>
              </DetailRow>
              <DetailRow label="Action">
                <span className="font-mono text-xs">{entry.action}</span>
              </DetailRow>
              <DetailRow label="Target">
                {target ?? '\u2014'}
              </DetailRow>
              <DetailRow label="User">
                {entry.user?.full_name ?? 'System / unauthenticated'}
              </DetailRow>
              <DetailRow label="When">
                {formatDateTime(entry.created_at)}
              </DetailRow>
              <DetailRow label="IP address">
                {entry.ip_address ?? '\u2014'}
              </DetailRow>
              <DetailRow label="Request ID">
                {entry.request_id ? (
                  <span className="font-mono text-xs">{entry.request_id}</span>
                ) : (
                  '\u2014'
                )}
              </DetailRow>
            </dl>

            <JsonBlock label="Before" value={entry.old_values} />
            <JsonBlock label="After" value={entry.new_values} />
            <JsonBlock label="Context" value={entry.context} />
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  )
}
