import { CaretUpDownIcon } from "@phosphor-icons/react"
import { OrganizationAvatar } from "../molecules/organization-avatar"
import { PropSelect, type PropSelectAction } from "../molecules/prop-select"
import { Button } from "../ui/button"
import { Skeleton } from "../ui/skeleton"

export interface WorkspaceOrganization {
  id: string
  name: string
  logoUrl?: string | null
}

export interface WorkspaceSwitcherLabels {
  selectOrg: string
  search: string
  noResults: string
}

export const DEFAULT_WORKSPACE_SWITCHER_LABELS: WorkspaceSwitcherLabels = {
  selectOrg: "Seleccionar organización",
  search: "Buscar organización…",
  noResults: "Sin resultados",
}

export interface WorkspaceSwitcherProps {
  organizations: WorkspaceOrganization[]
  /** La organización en la que estás. */
  current?: WorkspaceOrganization | null
  onSelect?: (org: WorkspaceOrganization) => void
  /** `false`: se ve el nombre, pero no se puede cambiar. */
  canSwitch?: boolean
  loading?: boolean
  /** Al pie del menú: los espacios de trabajo del equipo (Admin, Finanzas, DevOps). */
  actions?: PropSelectAction[]
  labels?: Partial<WorkspaceSwitcherLabels>
}

/** La organización en la que estás y, si se puede, cambiar a otra. Es el primer tramo de la miga. */
export function WorkspaceSwitcher({
  organizations,
  current,
  onSelect,
  canSwitch = true,
  loading = false,
  actions,
  labels,
}: WorkspaceSwitcherProps) {
  const l = { ...DEFAULT_WORKSPACE_SWITCHER_LABELS, ...labels }
  const identity = (
    <>
      <OrganizationAvatar name={current?.name} logoUrl={current?.logoUrl} size="sm" />
      <span className="truncate">{current?.name ?? l.selectOrg}</span>
    </>
  )

  if (loading && !current) return <Skeleton className="h-5 w-32" />
  if (!canSwitch) return <span className="flex min-w-0 items-center gap-2 text-sm font-medium text-foreground">{identity}</span>
  return (
    <PropSelect
      value={current ? { id: current.id, label: current.name } : null}
      options={organizations.map((o) => ({
        id: o.id,
        label: o.name,
        icon: <OrganizationAvatar name={o.name} logoUrl={o.logoUrl} size="sm" />,
      }))}
      onChange={(id) => {
        const org = organizations.find((o) => o.id === id)
        if (org) onSelect?.(org)
      }}
      allowEmpty={false}
      emptyLabel={l.selectOrg}
      ariaLabel={current ? `${l.selectOrg}: ${current.name}` : l.selectOrg}
      searchThreshold={0}
      searchPlaceholder={l.search}
      noResultsLabel={l.noResults}
      noOptionsLabel={l.noResults}
      actions={actions}
      trigger={
        <Button type="button" variant="ghost" size="sm" className="max-w-full">
          {identity}
          <CaretUpDownIcon data-icon="inline-end" />
        </Button>
      }
    />
  )
}
