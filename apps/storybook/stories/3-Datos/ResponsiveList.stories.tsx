import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
  ResponsiveList,
  formatMoneyCents,
  type ResponsiveListColumn,
} from '@autonexhub/react';

interface Invoice {
  id: number;
  client: string;
  number: string;
  amount_cents: number | null;
}

const INVOICES: Invoice[] = [
  { id: 1, client: 'Zamora Fitness', number: 'F-10', amount_cents: 42000 },
  { id: 2, client: 'Ávila Spa', number: 'F-2', amount_cents: null },
  { id: 3, client: 'Barcelona Gafas', number: 'F-1', amount_cents: 120000 },
];

const amount = (r: Invoice) => (r.amount_cents === null ? <span className="text-muted-foreground">—</span> : formatMoneyCents(r.amount_cents));

const COLUMNS: ResponsiveListColumn<Invoice>[] = [
  { key: 'client', header: 'Cliente', cell: (r) => <span className="font-medium">{r.client}</span>, sortValue: (r) => r.client },
  { key: 'number', header: 'Factura', cell: (r) => r.number, sortValue: (r) => r.number },
  { key: 'amount', header: 'Importe', cell: (r) => <span className="tabular-nums">{amount(r)}</span>, align: 'right', sortValue: (r) => r.amount_cents },
];

const meta: Meta<typeof ResponsiveList<Invoice, number>> = {
  title: 'Datos/Table',
  component: ResponsiveList,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Un listado: tabla en una tarjeta en el ordenador y, por debajo de 768 px, una lista de fichas sin desplazarse de lado (estrecha la ventana para verla). ' +
          'Cargando, vacío y con datos comparten marco y cabecera. Las columnas con `sortValue` se ordenan al pulsar su cabecera; con `selection` lleva casillas y con `onItemClick` se abre cada fila, también con el teclado.',
      },
    },
  },
  args: {
    items: INVOICES,
    columns: COLUMNS,
    getKey: (r) => r.id,
    getRowLabel: (r) => r.client,
    renderCard: (r) => (
      <div className="flex justify-between gap-4">
        <div>
          <p className="font-medium">{r.client}</p>
          <p className="text-muted-foreground">{r.number}</p>
        </div>
        <span className="tabular-nums">{amount(r)}</span>
      </div>
    ),
  },
};
export default meta;
type Story = StoryObj<typeof ResponsiveList<Invoice, number>>;

export const ResponsiveListConDatos: Story = {
  name: 'ResponsiveList: con datos',
  render: function Render(args) {
    const [selected, setSelected] = useState<Set<number>>(new Set([2]));
    return <ResponsiveList {...args} onItemClick={() => undefined} selection={{ selected, onChange: setSelected }} />;
  },
};

export const ResponsiveListCargando: Story = { name: 'ResponsiveList: cargando', args: { loading: true, skeletonRows: 3 } };

export const ResponsiveListVacio: Story = {
  name: 'ResponsiveList: vacío',
  args: {
    items: [],
    empty: (
      <Empty>
        <EmptyHeader>
          <EmptyTitle>Sin resultados</EmptyTitle>
          <EmptyDescription>Prueba con otros filtros.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    ),
  },
};
