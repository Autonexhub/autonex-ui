import { Fragment, useRef, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react';
import {
  AddressBookIcon,
  ArrowLeftIcon,
  ArrowsClockwiseIcon,
  BankIcon,
  BellIcon,
  BirdIcon,
  BooksIcon,
  BriefcaseIcon,
  BuildingsIcon,
  CalendarCheckIcon,
  CaretUpDownIcon,
  ChartBarIcon,
  ChartLineUpIcon,
  ChatTextIcon,
  ChatsCircleIcon,
  CheckSquareIcon,
  ClockIcon,
  CoinsIcon,
  CreditCardIcon,
  DatabaseIcon,
  EnvelopeIcon,
  ExamIcon,
  FileTextIcon,
  GaugeIcon,
  GearSixIcon,
  HandshakeIcon,
  HardDriveIcon,
  IdentificationCardIcon,
  KeyIcon,
  ListBulletsIcon,
  ListChecksIcon,
  MagnifyingGlassIcon,
  MegaphoneIcon,
  PackageIcon,
  PhoneIcon,
  PhoneOutgoingIcon,
  PlugsIcon,
  PlusIcon,
  PulseIcon,
  ReceiptIcon,
  RobotIcon,
  ShieldCheckIcon,
  TableIcon,
  TestTubeIcon,
  TrayIcon,
  UserIcon,
  UsersIcon,
  WrenchIcon,
} from '@phosphor-icons/react';
import {
  AppShell,
  AppSidebar,
  Button,
  Page,
  PropSelect,
  QuotaCard,
  ResponsiveList,
  SidebarBookmarksItem,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarInput,
  SidebarMenu,
  SidebarNavItem,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  UserMenu,
  WorkspaceSwitcher,
  type AppSidebarSection,
  type QuotaView,
  type RenderLink,
  type SidebarIcon,
  type UserMenuTheme,
  type WorkspaceOrganization,
} from '@autonexhub/react';
import { ClientRecord, ContactRecord, DealRecord } from './RecordPage';

const noop = () => {};

interface MenuPage {
  label: string;
  /** Con grupos, el icono va en el grupo y las páginas no llevan. */
  icon?: SidebarIcon;
  badge?: string;
}
interface Section {
  label: string;
  /** El nombre en la primera barra, si el de la página es largo. */
  short?: string;
  icon: SidebarIcon;
  badge?: string;
  /** Con menos de tres páginas no hay segunda barra. */
  groups: Array<{ label?: string; icon?: SidebarIcon; pages: MenuPage[] }>;
}

const pages = (...labels: string[]): MenuPage[] => labels.map((label) => ({ label }));
const RamboIcon: SidebarIcon = () => <BirdIcon className="text-ai" />;

export type SectionId =
  | 'rambo'
  | 'conversations'
  | 'incidents'
  | 'clients'
  | 'agents'
  | 'technicians'
  | 'campaigns'
  | 'settings'
  | 'admin'
  | 'finance'
  | 'devops';

/** El menú completo: todo lo que hay hoy en la app, en su sitio nuevo. */
const SECTIONS: Record<SectionId, Section> = {
  rambo: { label: 'Rambo', icon: RamboIcon, groups: [{ pages: pages('Rambo') }] },
  conversations: { label: 'Conversaciones', short: 'Bandeja', icon: ChatsCircleIcon, groups: [{ pages: pages('Conversaciones') }] },
  incidents: {
    label: 'Incidencias',
    icon: ListChecksIcon,
    badge: '3',
    groups: [
      {
        pages: [
          { label: 'Incidencias', icon: ListChecksIcon, badge: '3' },
          { label: 'Casos pendientes', icon: TrayIcon },
          { label: 'Tareas', icon: CheckSquareIcon },
        ],
      },
    ],
  },
  clients: {
    label: 'Clientes',
    icon: UsersIcon,
    groups: [
      {
        pages: [
          { label: 'Contactos', icon: AddressBookIcon },
          { label: 'Listas', icon: ListBulletsIcon },
          { label: 'Negocios', icon: HandshakeIcon },
          { label: 'Reservas', icon: CalendarCheckIcon },
        ],
      },
    ],
  },
  agents: {
    label: 'Agentes',
    icon: RobotIcon,
    groups: [
      {
        pages: [
          { label: 'Base de conocimientos', icon: BooksIcon },
          { label: 'Herramientas', icon: WrenchIcon },
          { label: 'Pruebas', icon: TestTubeIcon },
          { label: 'Métricas', icon: ChartLineUpIcon },
        ],
      },
    ],
  },
  technicians: {
    label: 'Técnicos',
    icon: IdentificationCardIcon,
    groups: [
      { label: 'Día a día', icon: CalendarCheckIcon, pages: pages('Planificación', 'Plantillas', 'Ausencias', 'Sustituciones') },
      { label: 'Datos', icon: DatabaseIcon, pages: pages('Actividades', 'Espacios') },
    ],
  },
  campaigns: {
    label: 'Campañas',
    icon: MegaphoneIcon,
    groups: [
      {
        pages: [
          { label: 'Campañas', icon: MegaphoneIcon },
          { label: 'Llamadas salientes', icon: PhoneOutgoingIcon },
          { label: 'Plantillas de WhatsApp', icon: ChatTextIcon },
          { label: 'Correos', icon: EnvelopeIcon },
        ],
      },
    ],
  },
  settings: {
    label: 'Ajustes',
    icon: GearSixIcon,
    groups: [
      { label: 'Mi cuenta', icon: UserIcon, pages: pages('Perfil', 'Claude') },
      {
        label: 'Organización',
        icon: BuildingsIcon,
        pages: pages('Primeros pasos', 'Estructura', 'Centros', 'Equipo', 'Roles', 'Departamentos', 'Servicios'),
      },
      { label: 'Conexiones', icon: PlugsIcon, pages: pages('Integraciones', 'Canales', 'API y MCP', 'Capacidades MCP') },
      { label: 'Forma de trabajar', icon: ListChecksIcon, pages: pages('Categorías', 'Respuestas guardadas', 'Cualificación') },
      { label: 'Plan', icon: CreditCardIcon, pages: pages('Consumo', 'Facturas', 'Avisos de consumo') },
    ],
  },
  admin: {
    label: 'Admin',
    icon: GearSixIcon,
    groups: [
      {
        label: 'Gestión',
        pages: [
          { label: 'Panel de control', icon: GaugeIcon },
          { label: 'Organizaciones', icon: BuildingsIcon },
          { label: 'Usuarios', icon: UsersIcon },
          { label: 'Cambios pendientes', icon: ListChecksIcon },
          { label: 'Plantillas de clientes', icon: ChatTextIcon },
          { label: 'Packs', icon: PackageIcon },
        ],
      },
      {
        label: 'Talento',
        pages: [
          { label: 'Posiciones', icon: BriefcaseIcon },
          { label: 'Candidaturas', icon: UsersIcon },
          { label: 'Pruebas técnicas', icon: ExamIcon },
          { label: 'Agenda', icon: ClockIcon },
        ],
      },
    ],
  },
  finance: {
    label: 'Finanzas',
    icon: ReceiptIcon,
    groups: [
      {
        label: 'Dirección',
        pages: [
          { label: 'Resumen', icon: GaugeIcon },
          { label: 'Pérdidas y ganancias', icon: TableIcon },
          { label: 'Tesorería', icon: CoinsIcon },
          { label: 'Previsión', icon: ChartLineUpIcon },
          { label: 'KPIs', icon: ChartBarIcon },
        ],
      },
      {
        label: 'Cobros',
        pages: [
          { label: 'Facturas y cobros', icon: ReceiptIcon },
          { label: 'Métodos de cobro', icon: BankIcon },
          { label: 'Negocios HubSpot', icon: BriefcaseIcon },
          { label: 'Facturas Holded', icon: FileTextIcon },
        ],
      },
      {
        label: 'Recursos',
        pages: [
          { label: 'Consumo de clientes', icon: GaugeIcon },
          { label: 'Almacenamiento', icon: HardDriveIcon },
          { label: 'Notificaciones', icon: BellIcon },
        ],
      },
    ],
  },
  devops: {
    label: 'DevOps',
    icon: PulseIcon,
    groups: [
      {
        pages: [
          { label: 'Calidad', icon: ShieldCheckIcon },
          { label: 'Observabilidad', icon: PulseIcon },
          { label: 'Vault', icon: KeyIcon },
          { label: 'Migración', icon: ArrowsClockwiseIcon },
        ],
      },
    ],
  },
};

const pagesOf = (id: SectionId) => SECTIONS[id].groups.flatMap((g) => g.pages.map((p) => ({ ...p, icon: p.icon ?? g.icon ?? SECTIONS[id].icon })));
const sectionOf = (label: string) => (Object.keys(SECTIONS) as SectionId[]).find((id) => pagesOf(id).some((p) => p.label === label));
const hasPages = (id: SectionId) => pagesOf(id).length > 2;

const COMMON: SectionId[] = ['rambo', 'conversations', 'incidents', 'clients', 'agents'];
const SOLUTIONS: SectionId[] = ['technicians', 'campaigns'];
/** Los espacios de trabajo del equipo: se entra desde el selector de organización. */
const SPACES: SectionId[] = ['admin', 'finance', 'devops'];

export const ORGANIZATIONS: WorkspaceOrganization[] = [
  { id: '1', name: 'Gimnasio Norte' },
  { id: '2', name: 'Piscinas Levante' },
  { id: '3', name: 'Clínica Centro' },
];

/** El selector de organización, que cambia de verdad. Al pie, los espacios de trabajo del equipo. */
export function DemoOrganization({ onSpace = noop }: { onSpace?: (id: SectionId) => void }) {
  const [current, setCurrent] = useState(ORGANIZATIONS[0]);
  return (
    <WorkspaceSwitcher
      organizations={ORGANIZATIONS}
      current={current}
      onSelect={setCurrent}
      actions={SPACES.map((id) => {
        const { label, icon: Icon } = SECTIONS[id];
        return { label, icon: <Icon />, onSelect: () => onSpace(id) };
      })}
    />
  );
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
      onFeedback={noop}
      settingsHref="#"
    />
  );
}

const AGENTS = [
  { id: 'reception', label: 'Recepción', hint: 'Teléfono', color: 'var(--success)' },
  { id: 'substitutions', label: 'Sustituciones', hint: 'WhatsApp', color: 'var(--success)' },
  { id: 'sales', label: 'Ventas', hint: 'Borrador', color: 'var(--warning)' },
];

/** Cambiar de agente desde la miga: el mismo `PropSelect` que la organización. */
function DemoAgent() {
  const [agent, setAgent] = useState(AGENTS[0]);
  return (
    <PropSelect
      value={agent}
      options={AGENTS}
      onChange={(id) => setAgent(AGENTS.find((a) => a.id === id) ?? AGENTS[0])}
      allowEmpty={false}
      emptyLabel="Elegir agente"
      ariaLabel={`Cambiar de agente: ${agent.label}`}
      actions={[
        { label: 'Ver todos', icon: <RobotIcon />, onSelect: noop },
        { label: 'Crear un agente', icon: <PlusIcon />, onSelect: noop },
      ]}
      trigger={
        <Button variant="ghost" size="sm">
          <span className="size-2 rounded-full" style={{ background: agent.color }} aria-hidden />
          {agent.label}
          <CaretUpDownIcon data-icon="inline-end" />
        </Button>
      }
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

/** Las páginas de una sección, con marcadores. En Ajustes, además, volver y buscar. */
function DemoPages({
  section,
  active,
  onPick,
  back,
  bookmarks,
  setBookmarks,
}: {
  section: SectionId;
  active: string;
  onPick: (page: string) => void;
  back: string;
  bookmarks: string[];
  setBookmarks: Dispatch<SetStateAction<string[]>>;
}) {
  const [search, setSearch] = useState('');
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
  const settings = section === 'settings';
  const found = (p: MenuPage) => p.label.toLowerCase().includes(search.trim().toLowerCase());

  return (
    <>
      {settings ? (
        <SidebarGroup className="gap-2">
          <SidebarMenu>
            <SidebarNavItem href="#" icon={ArrowLeftIcon} label={`Volver a ${back}`} renderLink={link(back)} />
          </SidebarMenu>
          <SidebarInput placeholder="Buscar un ajuste" aria-label="Buscar un ajuste" value={search} onChange={(e) => setSearch(e.target.value)} />
        </SidebarGroup>
      ) : (
        <SidebarBookmarksItem
          bookmarks={bookmarks.flatMap((label) => {
            const page = (Object.keys(SECTIONS) as SectionId[]).flatMap(pagesOf).find((p) => p.label === label);
            return page ? [{ id: label, href: `#${encodeURIComponent(label)}`, label, icon: page.icon, active: label === active }] : [];
          })}
          onRemove={toggle}
          onReorder={setBookmarks}
          renderLink={({ href, onClick, ...props }) => (
            <a
              {...props}
              href={href}
              onClick={(e) => {
                e.preventDefault();
                onClick?.(e);
                onPick(decodeURIComponent(href.slice(1)));
              }}
            />
          )}
        />
      )}
      {SECTIONS[section].groups
        .filter((g) => g.pages.some(found))
        .map(({ label, icon: Icon, pages: list }, i) => (
          <SidebarGroup key={label ?? i} className="py-1">
            {label && (
              <SidebarGroupLabel className="gap-2">
                {Icon && <Icon />}
                {label}
              </SidebarGroupLabel>
            )}
            <SidebarMenu>
              {list.filter(found).map((p) => (
                <SidebarNavItem
                  key={p.label}
                  href="#"
                  icon={p.icon}
                  label={p.label}
                  badge={p.badge}
                  active={p.label === active}
                  bookmarkable={!settings}
                  bookmarked={bookmarks.includes(p.label)}
                  onToggleBookmark={() => toggle(p.label)}
                  renderLink={link(p.label)}
                />
              ))}
            </SidebarMenu>
          </SidebarGroup>
        ))}
    </>
  );
}

const HeaderAction = ({ label, children }: { label: string; children: ReactNode }) => (
  <Tooltip>
    <TooltipTrigger asChild>
      <Button variant="ghost" size="icon-sm" aria-label={label}>
        {children}
      </Button>
    </TooltipTrigger>
    <TooltipContent>{label}</TooltipContent>
  </Tooltip>
);

interface RecordList {
  /** Lo que se cuenta de cada una, a la derecha. */
  column: string;
  rows: Array<{ name: string; detail: string; value: string }>;
  record: (name: string) => ReactNode;
}

/** Las páginas con fichas: su lista y la ficha de cada una. */
const RECORDS: Record<string, RecordList> = {
  Contactos: {
    column: 'Última conversación',
    rows: [
      { name: 'Lucía Ferrer', detail: '600 00 01 12', value: 'Hoy' },
      { name: 'Marc Vidal', detail: '600 00 02 34', value: 'Ayer' },
      { name: 'Nuria Costa', detail: '600 00 03 56', value: 'El lunes' },
    ],
    record: (name) => <ContactRecord name={name} />,
  },
  Negocios: {
    column: 'Etapa',
    rows: [
      { name: 'Bono anual', detail: 'Lucía Ferrer', value: 'Propuesta' },
      { name: 'Clases para empresa', detail: 'Marc Vidal', value: 'Visita' },
    ],
    record: (name) => <DealRecord name={name} />,
  },
  Organizaciones: {
    column: 'Plan',
    rows: [
      { name: 'Gimnasio Norte', detail: 'Cliente desde marzo de 2025', value: 'Pack Pro' },
      { name: 'Piscinas Levante', detail: 'Cliente desde junio de 2025', value: 'Pack Básico' },
    ],
    record: (name) => <ClientRecord name={name} />,
  },
};

export interface AppShellFrameProps {
  /** Lo que se ve en la página con la que se entra. */
  children?: ReactNode;
  /** La página abierta: de ella salen la sección, lo marcado en las barras y la miga. */
  page?: string;
  /** La ficha con la que se entra. Se vuelve a su lista con la miga, y de la lista se entra en otra. */
  entity?: string;
  /** La segunda barra está fijada. */
  open?: boolean;
  /** Con varios agentes, el de ahora se cambia en la miga. */
  agents?: boolean;
  /** Todavía no se sabe qué secciones tiene. */
  loading?: boolean;
  /** Se entra viendo el panel de otra organización. */
  viewing?: string;
  assistantOpen?: boolean;
  assistantPanel?: (close: () => void) => ReactNode;
}

/** `AppShell` montado como en la app, con datos de ejemplo: se puede navegar, soltar la segunda barra y abrir Rambo. */
export function AppShellFrame({
  children,
  page: initialPage = 'Conversaciones',
  entity,
  open: initialOpen = true,
  agents = false,
  loading = false,
  viewing,
  assistantOpen = false,
  assistantPanel,
}: AppShellFrameProps) {
  const [viewed, setViewed] = useState(viewing);
  const [page, setPage] = useState(initialPage);
  const [record, setRecord] = useState(entity);
  const [back, setBack] = useState('Conversaciones');
  const [open, setOpen] = useState(initialOpen);
  const [bookmarks, setBookmarks] = useState(['Contactos', 'Casos pendientes', 'Base de conocimientos']);
  const [rambo, setRambo] = useState(assistantOpen);
  const [chosen, setChosen] = useState(new Set<string>());
  const section = sectionOf(page) ?? 'conversations';
  const { label } = SECTIONS[section];
  const first = page === initialPage;
  const list = RECORDS[page];

  const goTo = (next: string) => {
    if (sectionOf(next) === 'settings' && section !== 'settings') setBack(page);
    setPage(next);
    setRecord(undefined);
  };
  // Entrar en una sección fija su lista, si tiene. Con Rambo abierto no: no cabrían los dos.
  const enter = (id: SectionId) => {
    if (id !== section) goTo(pagesOf(id)[0].label);
    if (hasPages(id) && !rambo) setOpen(true);
  };
  const entry = (id: SectionId): AppSidebarSection => ({
    id,
    label: SECTIONS[id].short ?? SECTIONS[id].label,
    title: SECTIONS[id].label,
    icon: SECTIONS[id].icon,
    badge: SECTIONS[id].badge,
    active: id === section,
    onSelect: () => enter(id),
    pages: hasPages(id) && (
      <DemoPages
        section={id}
        active={page}
        onPick={goTo}
        back={section === 'settings' ? back : page}
        bookmarks={bookmarks}
        setBookmarks={setBookmarks}
      />
    ),
  });
  // Rambo hace sitio soltando la segunda barra, y al cerrarse la deja como estaba.
  const pinnedBefore = useRef(open);
  const toggleRambo = (next: boolean) => {
    setRambo(next);
    if (next) pinnedBefore.current = open;
    setOpen(!next && (open || pinnedBefore.current));
  };

  return (
    <TooltipProvider>
      <AppShell
        open={open}
        onOpenChange={setOpen}
        path={record ? `/${page}/${record}` : `/${page}`}
        impersonating={viewed ? { name: viewed, onExit: () => setViewed(undefined) } : false}
        sectionLabel={loading ? undefined : agents && section === 'agents' ? <DemoAgent /> : label}
        pageLabel={loading ? undefined : page}
        pageHref={`/${page}`}
        entityLabel={record}
        renderLink={({ onClick, ...props }) => (
          <a
            {...props}
            onClick={(e) => {
              e.preventDefault();
              onClick?.(e);
              setRecord(undefined);
            }}
          />
        )}
        actions={
          <>
            <HeaderAction label="Buscar">
              <MagnifyingGlassIcon />
            </HeaderAction>
            {section === 'agents' && (
              <Button variant="outline" size="sm" aria-label="Probar">
                <PhoneIcon data-icon="inline-start" />
                <span className="hidden @md/header:inline">Probar</span>
              </Button>
            )}
          </>
        }
        showAssistantButton={section !== 'rambo'}
        assistantPanelOpen={rambo && section !== 'rambo'}
        assistantPanel={assistantPanel?.(() => toggleRambo(false))}
        onAssistantClick={() => (assistantPanel ? toggleRambo(true) : enter('rambo'))}
        sidebar={
          <AppSidebar
            loading={loading}
            sections={[COMMON, SOLUTIONS, SPACES.filter((id) => id === section)].map((group) => group.map(entry))}
            footerSections={[entry('settings')]}
            account={<DemoUser />}
            workspace={!loading && <DemoOrganization onSpace={enter} />}
            footer={!loading && section !== 'settings' && <QuotaCard view={QUOTA} today={TODAY} />}
          />
        }
      >
        {first && children ? (
          children
        ) : record && list ? (
          <Fragment key={record}>{list.record(record)}</Fragment>
        ) : (
          <Page key={page} title={page} description={list ? 'Pulsa en una fila para entrar en su ficha.' : 'Aquí va la página.'}>
            {list && (
              <ResponsiveList
                ariaLabel={page}
                items={list.rows}
                columns={[
                  {
                    key: 'name',
                    header: 'Nombre',
                    cell: (row) => (
                      <>
                        <p className="font-medium">{row.name}</p>
                        <p className="text-muted-foreground tabular-nums">{row.detail}</p>
                      </>
                    ),
                  },
                  { key: 'value', header: list.column, align: 'right', cell: (row) => <span className="text-muted-foreground">{row.value}</span> },
                ]}
                getKey={(row) => row.name}
                getRowLabel={(row) => row.name}
                selection={{ selected: chosen, onChange: setChosen }}
                onItemClick={(row) => setRecord(row.name)}
                renderCard={(row) => <p className="font-medium">{row.name}</p>}
              />
            )}
          </Page>
        )}
      </AppShell>
    </TooltipProvider>
  );
}
