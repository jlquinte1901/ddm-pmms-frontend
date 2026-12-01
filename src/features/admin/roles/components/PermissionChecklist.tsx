import type { Permission } from '@/shared/types/api'

const MODULE_LABELS: Record<string, string> = {
  shared: 'Shared',
  ddm: 'DDM',
  pmms: 'PMMS',
}

type PermissionChecklistProps = {
  permissions: Permission[]
  selected: Set<number>
  onToggle: (permissionId: number, checked: boolean) => void
}

export function PermissionChecklist({
  permissions,
  selected,
  onToggle,
}: PermissionChecklistProps) {
  const grouped = permissions.reduce<Record<string, Permission[]>>(
    (groups, permission) => {
      const key = permission.module || 'shared'

      groups[key] = groups[key] ?? []
      groups[key].push(permission)

      return groups
    },
    {},
  )

  return (
    <div className="space-y-3">
      {Object.entries(grouped).map(([module, items]) => (
        <fieldset key={module} className="rounded-lg border p-3">
          <legend className="px-1 text-sm font-medium text-foreground">
            {MODULE_LABELS[module] ?? module}
          </legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {items.map((permission) => (
              <label
                key={permission.id}
                className="flex items-start gap-2 text-sm text-foreground"
              >
                <input
                  type="checkbox"
                  className="mt-0.5 size-4 rounded border-input"
                  checked={selected.has(permission.id)}
                  onChange={(event) =>
                    onToggle(permission.id, event.target.checked)
                  }
                />
                <span className="font-mono text-xs break-all">
                  {permission.name}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
    </div>
  )
}
