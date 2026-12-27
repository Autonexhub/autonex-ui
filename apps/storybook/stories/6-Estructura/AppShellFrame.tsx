import { useState, type ReactNode } from 'react';
import {
  AddressBookIcon,
  BirdIcon,
  BooksIcon,
  BuildingsIcon,
  CalendarCheckIcon,
  ChartLineUpIcon,
  ChatCenteredTextIcon,
  ChatCircleDotsIcon,
  ChatTextIcon,
  ChatsCircleIcon,
  CheckSquareIcon,
  EnvelopeIcon,
  GearIcon,
  HandshakeIcon,
  ListBulletsIcon,
  MagnifyingGlassIcon,
  MegaphoneIcon,
  PackageIcon,
  PhoneIcon,
  PhoneOutgoingIcon,
  PlugsConnectedIcon,
  PulseIcon,
  ReceiptIcon,
  RobotIcon,
  StorefrontIcon,
  TestTubeIcon,
  TrayIcon,
  UsersIcon,
  UsersThreeIcon,
  WhatsappLogoIcon,
} from '@phosphor-icons/react';
import {
  AppShell,
  QuotaCard,
  RealmRail,
  SidebarBookmarksItem,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarNavItem,
  SidebarShell,
  TooltipProvider,
  UserMenu,
  WorkspaceSwitcher,
  type QuotaView,
  type RailEntry,
  type RenderLink,
  type SidebarIcon,
  type UserMenuTheme,
  type WorkspaceOrganization,
} from '@autonexhub/react';

const noop = () => {};

interface Module {
  label: string;
  /** Cómo se llama su página en la miga, si no es igual. */
  page?: string;
  icon: SidebarIcon;
  badge?: string;
  children?: Module[];
}

export type AreaId = 'agents' | 'operations' | 'crm';

/** Las áreas de la app con sus módulos, en grupos. */
const AREAS: Record<AreaId, { label: string; icon: SidebarIcon; groups: Array<{ label?: string; modules: Module[] }> }> = {
  agents: {
    label: 'Agentes IA',
    icon: RobotIcon,
    groups: [
      { modules: [{ label: 'Métricas', icon: ChartLineUpIcon }] },
      {
        label: 'Conversaciones',
        modules: [
          {
            label: 'Todas',
            page: 'Conversaciones',
            icon: ChatsCircleIcon,
            children: [
              { label: 'Teléfono', icon: PhoneIcon },
              { label: 'Web', icon: ChatCircleDotsIcon },
              { label: 'WhatsApp', icon: WhatsappLogoIcon },
            ],
          },
          { label: 'Casos pendientes', icon: TrayIcon, badge: '3' },
        ],
      },
      {
        label: 'Marketing',
        modules: [
          { label: 'Campañas', icon: MegaphoneIcon },
          { label: 'Llamadas salientes', icon: PhoneOutgoingIcon },
          { label: 'Plantillas', icon: ChatTextIcon },
        ],
      },
      { label: 'Notificaciones', modules: [{ label: 'Correos', icon: EnvelopeIcon }] },
      {
        label: 'Configuración',
        modules: [
          { label: 'Base de conocimientos', icon: BooksIcon },
          { label: 'Comportamiento', icon: ChatCenteredTextIcon },
          { label: 'Conexiones', icon: PlugsConnectedIcon },
          { label: 'Pruebas', icon: TestTubeIcon },
        ],
      },
    ],
  },
  operations: {
    label: 'Operaciones',
    icon: StorefrontIcon,
    groups: [
      {
        modules: [
          { label: 'Centros', icon: BuildingsIcon },
          { label: 'Servicios', icon: PackageIcon },
          { label: 'Equipo', icon: UsersThreeIcon },
          { label: 'Reservas', icon: CalendarCheckIcon },
        ],
      },
    ],
  },
  crm: {
    label: 'CRM',
    icon: UsersIcon,
    groups: [
      {
        modules: [
          { label: 'Contactos', icon: AddressBookIcon },
          { label: 'Listas', icon: ListBulletsIcon },
          { label: 'Negocios', icon: HandshakeIcon },
          { label: 'Tareas', icon: CheckSquareIcon },
        ],
      },
    ],
  },
};

const ALL_MODULES = Object.values(AREAS).flatMap((a) => a.groups.flatMap((g) => g.modules.flatMap((m) => [m, ...(m.children ?? [])])));

/** Lo que va en la barra de iconos: áreas, contextos de trabajo y, abajo, Buscar y Rambo. */
export function railEntries(area: AreaId, onSelect: (area: AreaId) => void = noop, onRambo = noop) {
  const entry = (id: string, label: string, icon: SidebarIcon, run = noop): RailEntry => ({ id, label, icon, onSelect: run });
  return {
    realms: (Object.keys(AREAS) as AreaId[]).map((id) => ({
      ...entry(id, AREAS[id].label, AREAS[id].icon, () => onSelect(id)),
      active: id === area,
    })),
    contexts: [entry('admin', 'Admin', GearIcon), entry('finance', 'Finanzas', ReceiptIcon), entry('devops', 'DevOps', PulseIcon)],
    footer: [entry('search', 'Buscar', MagnifyingGlassIcon), entry('rambo', 'Rambo IA', BirdIcon, onRambo)],
  };
}

export const ORGANIZATIONS: WorkspaceOrganization[] = [
  { id: '1', name: 'Gimnasio Norte' },
  { id: '2', name: 'Piscinas Levante' },
  { id: '3', name: 'Clínica Centro' },
];

/** El selector de organización, que cambia de verdad. */
export function DemoOrganization() {
  const [current, setCurrent] = useState(ORGANIZATIONS[0]);
  return <WorkspaceSwitcher organizations={ORGANIZATIONS} current={current} onSelect={setCurrent} />;
}

/** El menú del usuario, con el tema y el idioma que se elijan. */
export function DemoUser() {
  const [theme, setTheme] = useState<UserMenuTheme>('light');
  const [language, setLanguage] = useState('es');
  return (
    <UserMenu
      user={{ name: 'Lucía Martín', email: 'lucia@example.com' }}
      theme={theme}
      onThemeChange={setTheme}
      language={language}
      onLanguageChange={setLanguage}
      settingsHref="#"
    />
  );
}

const QUOTA: QuotaView = {
  pack_minutes: 45000,
  minutes_used: 14500,
  extra_minutes: 0,
  pack_name: 'Pack Pro',
  period_start: '2026-10-15',
};
/** Un día fijo, para que «Se renueva en 17 días» no cambie. */
export const TODAY = new Date(2026, 9, 29);

/** La lista de módulos de un área, con sus marcadores y la cuota al pie. */
export function DemoModules({
  area = 'agents',
  active,
  onPick = noop,
  bookmarks: initial = ['Contactos', 'Casos pendientes', 'Base de conocimientos'],
}: {
  area?: AreaId;
  active: string;
  onPick?: (label: string) => void;
  bookmarks?: string[];
}) {
  const [bookmarks, setBookmarks] = useState(initial);
  const link =
    (label: string): RenderLink =>
    ({ href, onClick, ...props }) => (
      <a
        href={href}
        onClick={(e) => {
          e.preventDefault();
          onClick?.(e);
          onPick(label);
        }}
        {...props}
      />
    );
  const toggle = (label: string) => setBookmarks((all) => (all.includes(label) ? all.filter((b) => b !== label) : [...all, label]));
  const row = ({ label, icon, badge, children }: Module, size?: 'sub') => (
    <SidebarNavItem
      key={label}
      href="#"
      icon={icon}
      label={label}
      badge={badge}
      size={size}
      active={label === active}
      bookmarkable={!children}
      bookmarked={bookmarks.includes(label)}
      onToggleBookmark={() => toggle(label)}
      renderLink={link(label)}
    >
      {children?.map((m) => row(m, 'sub'))}
    </SidebarNavItem>
  );

  return (
    <SidebarShell
      scrollKey={area}
      header={<DemoOrganization />}
      footer={<QuotaCard view={QUOTA} today={TODAY} />}
      account={<DemoUser />}
    >
      <SidebarBookmarksItem
        bookmarks={bookmarks.flatMap((label) => {
          const m = ALL_MODULES.find((x) => x.label === label);
          return m ? [{ id: label, href: '#', label, icon: m.icon, active: label === active }] : [];
        })}
        onRemove={toggle}
        onReorder={setBookmarks}
        renderLink={link(active)}
      />
      <h2 className="px-5 pt-2 text-base font-medium text-foreground">{AREAS[area].label}</h2>
      {AREAS[area].groups.map((g, i) => (
        <SidebarGroup key={i}>
          {g.label && <SidebarGroupLabel>{g.label}</SidebarGroupLabel>}
          <SidebarMenu>{g.modules.map((m) => row(m))}</SidebarMenu>
        </SidebarGroup>
      ))}
    </SidebarShell>
  );
}

export interface AppShellFrameProps {
  children: ReactNode;
  area?: AreaId;
  /** El módulo abierto: se marca en la lista y sale en la miga. */
  page?: string;
  /** El nombre de una ficha: el último tramo de la miga. */
  entity?: string;
  railPinned?: boolean;
  /** La lista de módulos está abierta. */
  open?: boolean;
  assistantOpen?: boolean;
  assistantPanel?: (close: () => void) => ReactNode;
}

/** `AppShell` montado como en la app, con datos de ejemplo: se puede navegar, plegar, fijar y abrir Rambo. */
export function AppShellFrame({
  children,
  area: initialArea = 'agents',
  page: initialPage = 'Todas',
  entity,
  railPinned = false,
  open: initialOpen = true,
  assistantOpen = false,
  assistantPanel,
}: AppShellFrameProps) {
  const [area, setArea] = useState(initialArea);
  const [page, setPage] = useState(initialPage);
  const [pinned, setPinned] = useState(railPinned);
  const [open, setOpen] = useState(initialOpen);
  const [rambo, setRambo] = useState(assistantOpen);

  return (
    <TooltipProvider>
      <AppShell
        open={open}
        onOpenChange={setOpen}
        sectionLabel={AREAS[area].label}
        pageLabel={ALL_MODULES.find((m) => m.label === page)?.page ?? page}
        pageHref="#"
        entityLabel={entity}
        onFeedback={noop}
        showAssistantButton
        assistantPanelOpen={rambo}
        assistantPanel={assistantPanel?.(() => setRambo(false))}
        onAssistantClick={() => setRambo((v) => !v)}
        rail={
          <RealmRail
            {...railEntries(
              area,
              (next) => {
                setArea(next);
                setPage(AREAS[next].groups[0].modules[0].label);
              },
              () => setRambo(true),
            )}
            ariaLabel="Áreas"
            brand={<DemoOrganization />}
            account={<DemoUser />}
            pinned={pinned}
            onTogglePin={() => setPinned((p) => !p)}
          />
        }
        sidebar={<DemoModules area={area} active={page} onPick={setPage} />}
      >
        {children}
      </AppShell>
    </TooltipProvider>
  );
}
