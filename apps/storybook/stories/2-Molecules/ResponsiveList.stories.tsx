import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { ResponsiveList, type ResponsiveListColumn, type SortState, Empty as EmptyState, EmptyDescription, EmptyHeader, EmptyTitle } from '@autonexhub/react';

interface Row {
  id: number;
  name: string;
  email: string;
  plan: string;
}

const ROWS: Row[] = [
  { id: 1, name: 'Clínica Sol', email: 'hola@clinicasol.es', plan: 'Pro' },
  { id: 2, name: 'Gimnasio Norte', email: 'info@gimnorte.es', plan: 'Básico' },
  { id: 3, name: 'Taller Mecánico Ruiz', email: 'taller@ruiz.es', plan: 'Pro' },
];

const COLUMNS: ResponsiveListColumn<Row>[] = [
  { key: 'name', header: 'Nombre', cell: (r) => <span className="font-medium">{r.name}</span> },
  { key: 'email', header: 'Email', cell: (r) => r.email },
  { key: 'plan', header: 'Plan', cell: (r) => r.plan, align: 'right' },
];

const meta: Meta<typeof ResponsiveList<Row, number>> = {
  title: '2-Molecules/ResponsiveList',
  component: ResponsiveList,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Tabla con el marco de la casa desde `md`; lista de tarjetas por debajo, sin scroll horizontal de página. Cargando, vacío y con datos comparten marco y cabecera para que nada salte.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof ResponsiveList<Row, number>>;

const base = {
  columns: COLUMNS,
  getKey: (r: Row) => r.id,
  getRowLabel: (r: Row) => r.name,
  renderCard: (r: Row) => (
    <div>
      <p className="font-medium">{r.name}</p>
      <p className="text-sm text-muted-foreground">{r.email}</p>
    </div>
  ),
};

export const Default: Story = { args: { ...base, items: ROWS } };

export const Loading: Story = { args: { ...base, items: [], loading: true } };

export const Empty: Story = {
  args: { ...base, items: [], empty: <EmptyState><EmptyHeader><EmptyTitle>Sin resultados</EmptyTitle><EmptyDescription>Prueba con otros filtros</EmptyDescription></EmptyHeader></EmptyState> },
};

export const Selectable: Story = {
  render: () => {
    const [selected, setSelected] = useState<Set<number>>(new Set([2]));
    return <ResponsiveList {...base} items={ROWS} selection={{ selected, onChange: setSelected }} />;
  },
};

interface Invoice {
  id: number;
  client: string;
  number: string;
  amount_cents: number | null;
}

const INVOICES: Invoice[] = [
  { id: 1, client: 'Zamora Fitness', number: 'F-10', amount_cents: 42000 },
  { id: 2, client: 'Ávila Spa', number: 'F-2', amount_cents: null },
  { id: 3, client: 'avila dental', number: 'F-7', amount_cents: 9900 },
  { id: 4, client: 'Barcelona Gafas', number: 'F-1', amount_cents: 120000 },
];

const eur = (c: number | null) => (c === null ? '—' : (c / 100).toLocaleString('es-ES', { style: 'currency', currency: 'EUR' }));

const SORTABLE_COLUMNS: ResponsiveListColumn<Invoice>[] = [
  { key: 'client', header: 'Cliente', cell: (r) => <span className="font-medium">{r.client}</span>, sortValue: (r) => r.client },
  { key: 'number', header: 'Factura', cell: (r) => r.number, sortValue: (r) => r.number },
  { key: 'amount', header: 'Importe', cell: (r) => eur(r.amount_cents), align: 'right', sortValue: (r) => r.amount_cents },
  { key: 'note', header: 'Nota', cell: () => 'Sin orden' },
];

const sortableBase = {
  columns: SORTABLE_COLUMNS,
  getKey: (r: Invoice) => r.id,
  getRowLabel: (r: Invoice) => r.client,
  renderCard: (r: Invoice) => (
    <div className="flex justify-between gap-4">
      <span className="font-medium">{r.client}</span>
      <span className="tabular-nums">{eur(r.amount_cents)}</span>
    </div>
  ),
};

/**
 * Columnas con `sortValue`: la cabecera ordena (asc → desc → sin orden). Textos en español sin tildes ni mayúsculas
 * («Ávila» junto a «avila»), facturas en orden natural (F-2 antes que F-10) y los vacíos siempre al final.
 * Sin `sort`, la lista guarda el orden por dentro.
 */
export const Sortable: StoryObj<typeof ResponsiveList<Invoice, number>> = {
  render: () => <ResponsiveList {...sortableBase} items={INVOICES} />,
};

/** Orden controlado por la página (`sort` + `onSortChange`), por ejemplo para guardarlo en la URL. */
export const SortableControlled: StoryObj<typeof ResponsiveList<Invoice, number>> = {
  render: () => {
    const [sort, setSort] = useState<SortState | null>({ key: 'amount', dir: 'desc' });
    return (
      <div className="flex flex-col gap-2">
        <p className="text-xs text-muted-foreground">Orden: {sort ? `${sort.key} ${sort.dir}` : 'sin orden'}</p>
        <ResponsiveList {...sortableBase} items={INVOICES} sort={sort} onSortChange={setSort} />
      </div>
    );
  },
};
