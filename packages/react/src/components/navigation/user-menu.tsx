import { CaretUpDownIcon, GearIcon, MonitorIcon, MoonIcon, SignOutIcon, SunIcon, TranslateIcon } from "@phosphor-icons/react"
import type { ReactNode } from "react"
import { initialsFromName } from "../../lib/initials"
import { defaultRenderLink, type RenderLink } from "../../lib/render-link"
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu"
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "../ui/sidebar"

export interface UserMenuUser {
  name: string
  email: string
  avatarUrl?: string
}

export interface UserMenuLanguage {
  code: string
  label: string
}

export interface UserMenuLabels {
  settings: string
  theme: string
  language: string
  themeLight: string
  themeDark: string
  themeSystem: string
  logout: string
}

export const DEFAULT_USER_MENU_LABELS: UserMenuLabels = {
  settings: "Configuración",
  theme: "Tema",
  language: "Idioma",
  themeLight: "Claro",
  themeDark: "Oscuro",
  themeSystem: "Como el sistema",
  logout: "Cerrar sesión",
}

export const DEFAULT_USER_MENU_LANGUAGES: UserMenuLanguage[] = [
  { code: "es", label: "Español" },
  { code: "ca", label: "Català" },
  { code: "en", label: "English" },
]

export type UserMenuTheme = "light" | "dark" | "system"

export interface UserMenuProps {
  user: UserMenuUser
  settingsHref?: string
  theme?: UserMenuTheme
  onThemeChange?: (theme: UserMenuTheme) => void
  /** Código del idioma activo. */
  language?: string
  languages?: UserMenuLanguage[]
  onLanguageChange?: (code: string) => void
  onLogout?: () => void
  labels?: Partial<UserMenuLabels>
  renderLink?: RenderLink
}

const THEMES = [
  { value: "light", icon: SunIcon, label: "themeLight" },
  { value: "dark", icon: MoonIcon, label: "themeDark" },
  { value: "system", icon: MonitorIcon, label: "themeSystem" },
] as const

/** Un submenú con sus opciones. En el móvil, donde no cabe al lado, van en el propio menú (`inline`). */
function Choice({ inline, icon, label, children }: { inline: boolean; icon: ReactNode; label: string; children: ReactNode }) {
  if (inline) {
    return (
      <>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>{label}</DropdownMenuLabel>
        {children}
      </>
    )
  }
  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger className="gap-2.5">
        {icon}
        {label}
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent>{children}</DropdownMenuSubContent>
    </DropdownMenuSub>
  )
}

/**
 * El usuario al pie de la barra (el `NavUser` de shadcn): configuración, tema, idioma y cerrar sesión. Con la barra
 * plegada se queda en el avatar.
 */
export function UserMenu({
  user,
  settingsHref = "/settings",
  theme = "system",
  onThemeChange,
  language = "es",
  languages = DEFAULT_USER_MENU_LANGUAGES,
  onLanguageChange,
  onLogout,
  labels,
  renderLink = defaultRenderLink,
}: UserMenuProps) {
  const l = { ...DEFAULT_USER_MENU_LABELS, ...labels }
  const { isMobile } = useSidebar()
  const ThemeIcon = THEMES.find((t) => t.value === theme)?.icon ?? MonitorIcon
  const identity = (
    <>
      <Avatar>
        <AvatarImage src={user.avatarUrl} alt="" />
        <AvatarFallback>{initialsFromName(user.name)}</AvatarFallback>
      </Avatar>
      <div className="grid flex-1 text-left text-sm leading-tight">
        <span className="truncate font-medium text-foreground">{user.name}</span>
        <span className="truncate text-xs text-muted-foreground">{user.email}</span>
      </div>
    </>
  )

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              type="button"
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground md:h-8 md:rounded-full md:p-0"
            >
              {identity}
              <CaretUpDownIcon className="mr-2 ml-auto" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="min-w-56" side={isMobile ? "top" : "right"} align="end" sideOffset={isMobile ? 4 : 12}>
            <DropdownMenuLabel className="flex items-center gap-2 font-normal">{identity}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem asChild>
                {renderLink({
                  href: settingsHref,
                  className: "",
                  children: (
                    <>
                      <GearIcon />
                      {l.settings}
                    </>
                  ),
                })}
              </DropdownMenuItem>
              <Choice inline={isMobile} icon={<ThemeIcon />} label={l.theme}>
                <DropdownMenuRadioGroup aria-label={l.theme} value={theme} onValueChange={(v) => onThemeChange?.(v as UserMenuTheme)}>
                  {THEMES.map(({ value, icon: Icon, label }) => (
                    <DropdownMenuRadioItem key={value} value={value}>
                      <Icon />
                      {l[label]}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </Choice>
              <Choice inline={isMobile} icon={<TranslateIcon />} label={l.language}>
                <DropdownMenuRadioGroup aria-label={l.language} value={language} onValueChange={onLanguageChange}>
                  {languages.map(({ code, label }) => (
                    <DropdownMenuRadioItem key={code} value={code} lang={code}>
                      {label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </Choice>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem onSelect={onLogout}>
                <SignOutIcon />
                {l.logout}
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
