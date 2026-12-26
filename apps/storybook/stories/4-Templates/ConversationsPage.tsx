import { useState } from 'react';
import { Archive, CheckCircle, X } from '@phosphor-icons/react';
import {
  Badge,
  Button,
  ChannelBadge,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
  FilterBar,
  ResponsiveList,
  Separator,
  Tabs,
  TabsList,
  TabsTrigger,
  applyLocalFilters,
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
}

const CONVERSATIONS: Conversation[] = [
  { id: 1, client: 'María López', topic: 'Quiere cambiar su cita del jueves', channel: 'voice', status: 'done', messages: 12, time: '14:32' },
  { id: 2, client: 'Carlos Ruiz', topic: 'Pregunta el precio del bono de diez sesiones', channel: 'whatsapp', status: 'open', messages: 8, time: '13:45' },
  { id: 3, client: 'Ana Martínez', topic: 'Pide hablar con una persona', channel: 'web', status: 'waiting', messages: 3, time: '12:15' },
  { id: 4, client: 'Pedro García', topic: 'Confirma la reserva de las 18:00', channel: 'whatsapp', status: 'done', messages: 15, time: '11:30' },
  { id: 5, client: 'Lucía Ferrer', topic: 'Quiere saber el horario del sábado', channel: 'instagram', status: 'done', messages: 6, time: '10:58' },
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
];

const NO_FILTERS: FilterBarState = { values: {} };

/** La página de un listado, con datos de ejemplo: canales, filtros, columnas, orden y elegir filas funcionan. */
export function ConversationsPage({ initialSelected = [] }: { initialSelected?: number[] }) {
  const [channel, setChannel] = useState('all');
  const [filters, setFilters] = useState(NO_FILTERS);
  const [selected, setSelected] = useState(new Set(initialSelected));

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
          <TabsList variant="line">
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
            columns={COLUMNS.map(({ key, header }) => ({ key, label: String(header) }))}
            value={filters}
            onChange={setFilters}
          />
        )}
        <ResponsiveList
          ariaLabel="Conversaciones"
          items={rows}
          columns={COLUMNS.filter((c) => filters.visibleColumns?.includes(c.key) ?? true)}
          getKey={(c) => c.id}
          getRowLabel={(c) => c.client}
          onItemClick={() => undefined}
          selection={{ selected, onChange: setSelected }}
          renderCard={(c) => (
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="font-medium">{c.client}</p>
                <p className="text-muted-foreground">{c.topic}</p>
              </div>
              <StatusBadge status={c.status} />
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
