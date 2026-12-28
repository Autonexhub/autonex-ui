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
  /** `false`: se ve el logo, pero no se puede cambiar. */
  canSwitch?: boolean
  loading?: boolean
  /** Al pie del menú: los espacios de trabajo del equipo (Admin, Finanzas, DevOps). */
  actions?: PropSelectAction[]
  labels?: Partial<WorkspaceSwitcherLabels>
}

/** El logo de la organización en la que estás, o sus iniciales, y al pulsarlo la lista para cambiar. Va arriba de `AppSidebar`. */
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
  const name = current?.name ?? l.selectOrg
  const logo = <OrganizationAvatar name={current?.name} logoUrl={current?.logoUrl} />

  if (loading && !current) return <Skeleton className="size-8 bg-sidebar-accent" />
  if (!canSwitch) {
    return (
      <span role="img" aria-label={name} title={name}>
        {logo}
      </span>
    )
  }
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
        <Button type="button" variant="ghost" title={name} className="gap-1 px-1.5">
          {logo}
          <CaretUpDownIcon />
        </Button>
      }
    />
  )
}
