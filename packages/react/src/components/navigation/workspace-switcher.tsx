import { CaretUpDownIcon } from "@phosphor-icons/react"
import { OrganizationAvatar } from "../molecules/organization-avatar"
import { PropSelect } from "../molecules/prop-select"
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarMenuSkeleton } from "../ui/sidebar"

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
  labels?: Partial<WorkspaceSwitcherLabels>
}

/** En la barra, el botón mide lo que el logo y tiene sus esquinas: con las del botón, más redondas, se las recortaría. */
const onRail = "md:h-8 md:rounded-md md:p-0"

/** La organización en la que estás y, si se puede, cambiar a otra. Va arriba de la barra; plegada, solo el logo. */
export function WorkspaceSwitcher({
  organizations,
  current,
  onSelect,
  canSwitch = true,
  loading = false,
  labels,
}: WorkspaceSwitcherProps) {
  const l = { ...DEFAULT_WORKSPACE_SWITCHER_LABELS, ...labels }
  const identity = (
    <>
      <OrganizationAvatar name={current?.name} logoUrl={current?.logoUrl} />
      <span className="flex-1 truncate font-medium text-foreground">{current?.name ?? l.selectOrg}</span>
    </>
  )

  let row
  if (loading && !current) {
    row = <SidebarMenuSkeleton showIcon />
  } else if (!canSwitch) {
    row = (
      <SidebarMenuButton asChild size="lg" className={`pointer-events-none ${onRail}`}>
        <div>{identity}</div>
      </SidebarMenuButton>
    )
  } else {
    row = (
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
        trigger={
          <SidebarMenuButton type="button" size="lg" className={`data-open:bg-sidebar-accent ${onRail}`}>
            {identity}
            <CaretUpDownIcon className="mr-2 ml-auto" />
          </SidebarMenuButton>
        }
      />
    )
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>{row}</SidebarMenuItem>
    </SidebarMenu>
  )
}
