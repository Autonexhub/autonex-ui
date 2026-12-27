import { useState } from 'react';
import { Archive, CheckCircle, Star, X } from '@phosphor-icons/react';
import {
  Badge,
  Button,
  ChannelBadge,
  ColumnManager,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
  FilterBar,
  ResponsiveList,
  ScoreBadge,
  Separator,
  Tabs,
  TabsList,
  TabsTrigger,
  Toggle,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  applyLocalFilters,
  useColumnManager,
  type ChannelType,
  type FilterBarState,
  type ResponsiveListColumn,
} from '@autonexhub/react';

type Status = 'open' | 'waiting' | 'done';
interface Conversation {
  id: number;
  client: string;
  topic: string;
  channel: ChannelType;
  status: Status;
  messages: number;
  time: string;
  score: number;
}

const CONVERSATIONS: Conversation[] = [
  { id: 1, client: 'María López', topic: 'Quiere cambiar su cita del jueves', channel: 'voice', status: 'done', messages: 12, time: '14:32', score: 85 },
  { id: 2, client: 'Carlos Ruiz', topic: 'Pregunta el precio del bono', channel: 'whatsapp', status: 'open', messages: 8, time: '13:45', score: 72 },
  { id: 3, client: 'Ana Martínez', topic: 'Pide hablar con una persona', channel: 'web', status: 'waiting', messages: 3, time: '12:15', score: 90 },
  { id: 4, client: 'Pedro García', topic: 'Confirma la reserva de las 18:00', channel: 'instagram', status: 'done', messages: 15, time: '11:30', score: 68 },
  { id: 5, client: 'Laura Sánchez', topic: 'Pregunta el horario del sábado', channel: 'voice', status: 'done', messages: 6, time: '10:22', score: 95 },
];

const STATUS: Record<Status, { label: string; variant: 'info' | 'warning' | 'success' }> = {
  open: { label: 'En curso', variant: 'info' },
  waiting: { label: 'Pendiente', variant: 'warning' },
  done: { label: 'Resuelta', variant: 'success' },
};

const CHANNEL_TABS = [
  ['all', 'Todas'],
  ['voice', 'Teléfono'],
  ['whatsapp', 'WhatsApp'],
  ['web', 'Web'],
  ['instagram', 'Instagram'],
  ['facebook', 'Facebook'],
];

const StatusBadge = ({ status }: { status: Status }) => <Badge variant={STATUS[status].variant}>{STATUS[status].label}</Badge>;

const COLUMNS: ResponsiveListColumn<Conversation>[] = [
  {
    key: 'client',
    header: 'Conversación',
    sortValue: (c) => c.client,
    cell: (c) => (
      <>
        <p className="font-medium">{c.client}</p>
        <p className="whitespace-normal text-muted-foreground">{c.topic}</p>
      </>
    ),
  },
  { key: 'channel', header: 'Canal', cell: (c) => <ChannelBadge channel={c.channel} /> },
  { key: 'status', header: 'Estado', cell: (c) => <StatusBadge status={c.status} /> },
  { key: 'messages', header: 'Mensajes', align: 'right', sortValue: (c) => c.messages, cell: (c) => <span className="tabular-nums">{c.messages}</span> },
  { key: 'time', header: 'Hora', align: 'right', sortValue: (c) => c.time, cell: (c) => <span className="text-muted-foreground tabular-nums">{c.time}</span> },
  { key: 'score', header: 'RAP Score', align: 'right', sortValue: (c) => c.score, cell: (c) => <ScoreBadge score={c.score} /> },
];

const COLUMN_CHOICES = COLUMNS.map(({ key, header }) => ({ id: key, label: String(header), required: key === 'client' }));

/** La estrella destaca la conversación sin abrirla: el clic no llega a la fila. */
function StarToggle({ client, starred, onChange }: { client: string; starred: boolean; onChange: () => void }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Toggle
          size="sm"
          aria-label={`Destacar la conversación de ${client}`}
          pressed={starred}
          onPressedChange={onChange}
          onClick={(e) => e.stopPropagation()}
        >
          <Star weight={starred ? 'fill' : 'regular'} />
        </Toggle>
      </TooltipTrigger>
      <TooltipContent>{starred ? 'Quitar de destacadas' : 'Destacar'}</TooltipContent>
    </Tooltip>
  );
}

const NO_FILTERS: FilterBarState = { values: {} };

/** La página de un listado, con datos de ejemplo: canales, filtros, columnas, orden, elegir filas y destacarlas funcionan. */
export function ConversationsPage({ initialSelected = [] }: { initialSelected?: number[] }) {
  const [channel, setChannel] = useState('all');
  const [filters, setFilters] = useState(NO_FILTERS);
  const columns = useColumnManager('storybook-conversaciones', COLUMN_CHOICES);
  const [selected, setSelected] = useState(new Set(initialSelected));
  const [starred, setStarred] = useState(new Set([3]));

  const toggleStar = (id: number) => {
    const next = new Set(starred);
    if (!next.delete(id)) next.add(id);
    setStarred(next);
  };
  const star = (c: Conversation) => <StarToggle client={c.client} starred={starred.has(c.id)} onChange={() => toggleStar(c.id)} />;

  const rows = applyLocalFilters(channel === 'all' ? CONVERSATIONS : CONVERSATIONS.filter((c) => c.channel === channel), filters, {
    getFieldValue: (c) => c.status,
    search: (c) => `${c.client} ${c.topic}`,
  });

  return (
    <div className="flex flex-col gap-6 px-4 py-6 md:px-10">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Conversaciones</h1>
        <p className="text-sm text-muted-foreground">Lo que han hablado hoy tus clientes con el agente.</p>
      </div>

      <Tabs value={channel} onValueChange={setChannel}>
        <div className="scroll-fade-x scrollbar-none overflow-x-auto">
          <TabsList>
            {CHANNEL_TABS.map(([value, label]) => (
              <TabsTrigger key={value} value={value}>
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
      </Tabs>

      <div className="flex flex-col gap-4">
        {selected.size > 0 ? (
          <div role="toolbar" aria-label="Acciones con las elegidas" className="flex min-h-9 flex-wrap items-center gap-2">
            <span className="text-sm font-medium tabular-nums">{selected.size === 1 ? '1 elegida' : `${selected.size} elegidas`}</span>
            <Separator orientation="vertical" className="mx-1 data-vertical:h-4 data-vertical:self-auto" />
            <Button variant="outline" size="sm">
              <CheckCircle data-icon="inline-start" /> Resolver
            </Button>
            <Button variant="outline" size="sm" onClick={() => setStarred(new Set([...starred, ...selected]))}>
              <Star data-icon="inline-start" /> Destacar
            </Button>
            <Button variant="outline" size="sm">
              <Archive data-icon="inline-start" /> Archivar
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setSelected(new Set())}>
              <X data-icon="inline-start" /> Quitar selección
            </Button>
          </div>
        ) : (
          <FilterBar
            fields={[{ key: 'status', label: 'Estado', nullable: false, options: Object.entries(STATUS).map(([value, { label }]) => ({ value, label })) }]}
            value={filters}
            onChange={setFilters}
            rightSlot={
              <ColumnManager
                columns={COLUMN_CHOICES}
                visibleColumns={columns.visibleColumns}
                columnOrder={columns.columnOrder}
                onVisibilityChange={columns.handleVisibilityChange}
                onOrderChange={columns.handleOrderChange}
              />
            }
          />
        )}
        <ResponsiveList
          ariaLabel="Conversaciones"
          items={rows}
          columns={[
            ...columns.getVisibleOrderedColumns().flatMap(({ id }) => COLUMNS.find((c) => c.key === id) ?? []),
            // Fuera de «Columnas»: siempre está, al final de la fila.
            { key: 'star', header: <span className="sr-only">Destacada</span>, align: 'right', cell: star },
          ]}
          getKey={(c) => c.id}
          getRowLabel={(c) => c.client}
          onItemClick={() => undefined}
          selection={{ selected, onChange: setSelected }}
          renderCard={(c) => (
            <div className="flex items-start justify-between gap-4">
              <div className="flex min-w-0 flex-col gap-2">
                <div>
                  <p className="font-medium">{c.client}</p>
                  <p className="text-muted-foreground">{c.topic}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={c.status} />
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    RAP <ScoreBadge score={c.score} />
                  </span>
                </div>
              </div>
              {/* A la altura del nombre, que es más bajo que el botón. */}
              <div className="-my-1.5">{star(c)}</div>
            </div>
          )}
          empty={
            <Empty>
              <EmptyHeader>
                <EmptyTitle>Ninguna conversación coincide</EmptyTitle>
                <EmptyDescription>Prueba con otro canal o quita algún filtro.</EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button
                  variant="outline"
                  onClick={() => {
                    setChannel('all');
                    setFilters(NO_FILTERS);
                  }}
                >
                  Quitar filtros
                </Button>
              </EmptyContent>
            </Empty>
          }
        />
      </div>
    </div>
  );
}
