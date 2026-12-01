import {
  KeyRound,
  Pencil,
  RotateCcw,
  Trash2,
  UserCheck,
  UserX,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatDateTime } from '@/shared/lib/formatters'
import type { AdminUser } from '../types'

type UsersTableProps = {
  users: AdminUser[]
  currentUserId: number | undefined
  busyId: number | null
  onEdit: (user: AdminUser) => void
  onPermissions: (user: AdminUser) => void
  onToggleActive: (user: AdminUser) => void
  onDelete: (user: AdminUser) => void
  onRestore: (user: AdminUser) => void
}

export function UsersTable({
  users,
  currentUserId,
  busyId,
  onEdit,
  onPermissions,
  onToggleActive,
  onDelete,
  onRestore,
}: UsersTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border bg-card">
      <table className="w-full text-sm">
        <caption className="sr-only">System users</caption>
        <thead className="bg-muted/60 text-left text-xs tracking-wide text-muted-foreground uppercase">
          <tr>
            <th scope="col" className="px-4 py-2 font-medium">
              User
            </th>
            <th scope="col" className="px-4 py-2 font-medium">
              Role
            </th>
            <th scope="col" className="px-4 py-2 font-medium">
              Section
            </th>
            <th scope="col" className="px-4 py-2 font-medium">
              Status
            </th>
            <th scope="col" className="px-4 py-2 font-medium">
              Last login
            </th>
            <th scope="col" className="px-4 py-2 text-right font-medium">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {users.map((user) => {
            const deleted = user.deleted_at !== null
            const isSelf = user.id === currentUserId
            const busy = busyId === user.id

            return (
              <tr key={user.id} className="align-top">
                <td className="px-4 py-3">
                  <p className="font-medium text-foreground">
                    {user.full_name}
                    {isSelf ? (
                      <span className="ml-2 text-xs font-normal text-muted-foreground">
                        (you)
                      </span>
                    ) : null}
                  </p>
                  <p className="text-xs text-muted-foreground">{user.email}</p>
                </td>
                <td className="px-4 py-3">
                  {user.role ? (
                    <Badge variant="outline">{user.role.label}</Badge>
                  ) : (
                    <span className="text-muted-foreground">{'\u2014'}</span>
                  )}
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {user.section ?? '\u2014'}
                </td>
                <td className="px-4 py-3">
                  {deleted ? (
                    <Badge variant="outline">Deleted</Badge>
                  ) : user.is_active ? (
                    <Badge>Active</Badge>
                  ) : (
                    <Badge variant="outline">Inactive</Badge>
                  )}
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                  {user.last_login_at
                    ? formatDateTime(user.last_login_at)
                    : '\u2014'}
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap justify-end gap-1">
                    {deleted ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={busy}
                        onClick={() => onRestore(user)}
                      >
                        <RotateCcw aria-hidden="true" />
                        Restore
                      </Button>
                    ) : (
                      <>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={busy}
                          onClick={() => onEdit(user)}
                        >
                          <Pencil aria-hidden="true" />
                          Edit
                        </Button>
                        {user.role?.name === 'viewer' ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={busy}
                            onClick={() => onPermissions(user)}
                          >
                            <KeyRound aria-hidden="true" />
                            Permissions
                          </Button>
                        ) : null}
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={busy || isSelf}
                          onClick={() => onToggleActive(user)}
                        >
                          {user.is_active ? (
                            <UserX aria-hidden="true" />
                          ) : (
                            <UserCheck aria-hidden="true" />
                          )}
                          {user.is_active ? 'Deactivate' : 'Activate'}
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={busy || isSelf}
                          onClick={() => onDelete(user)}
                        >
                          <Trash2 aria-hidden="true" />
                          Delete
                        </Button>
                      </>
                    )}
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
