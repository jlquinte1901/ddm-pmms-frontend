import { KeyRound, Pencil, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { Role } from '@/shared/types/api'

type RolesTableProps = {
  roles: Role[]
  busyId: number | null
  onPermissions: (role: Role) => void
  onEdit: (role: Role) => void
  onDelete: (role: Role) => void
}

export function RolesTable({
  roles,
  busyId,
  onPermissions,
  onEdit,
  onDelete,
}: RolesTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border bg-card">
      <table className="w-full text-sm">
        <caption className="sr-only">System roles</caption>
        <thead className="bg-muted/60 text-left text-xs tracking-wide text-muted-foreground uppercase">
          <tr>
            <th scope="col" className="px-4 py-2 font-medium">
              Role
            </th>
            <th scope="col" className="px-4 py-2 font-medium">
              Type
            </th>
            <th scope="col" className="px-4 py-2 text-right font-medium">
              Permissions
            </th>
            <th scope="col" className="px-4 py-2 text-right font-medium">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {roles.map((role) => {
            const busy = busyId === role.id

            return (
              <tr key={role.id} className="align-top">
                <td className="px-4 py-3">
                  <p className="font-medium text-foreground">{role.label}</p>
                  <p className="font-mono text-xs text-muted-foreground">
                    {role.name}
                  </p>
                </td>
                <td className="px-4 py-3">
                  <Badge variant={role.is_system ? 'outline' : 'secondary'}>
                    {role.is_system ? 'System' : 'Custom'}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-right tabular-nums text-muted-foreground">
                  {role.permissions_count ?? 0}
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap justify-end gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={busy}
                      onClick={() => onPermissions(role)}
                    >
                      <KeyRound aria-hidden="true" />
                      Permissions
                    </Button>
                    {!role.is_system ? (
                      <>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={busy}
                          onClick={() => onEdit(role)}
                        >
                          <Pencil aria-hidden="true" />
                          Edit
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={busy}
                          onClick={() => onDelete(role)}
                        >
                          <Trash2 aria-hidden="true" />
                          Delete
                        </Button>
                      </>
                    ) : null}
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
