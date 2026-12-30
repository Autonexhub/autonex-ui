import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { ActiveFilters, type ActiveFilter } from '@autonexhub/react';

const meta: Meta<typeof ActiveFilters> = {
  title: 'Datos/FilterBar',
  component: ActiveFilters,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Lo que hay filtrado ahora mismo, en píldoras con su aspa, justo debajo de la barra de filtros. ' +
          'Un filtro de varios valores ("Centro: 2") no dice por qué falta media lista; aquí cada valor se lee de un vistazo y se quita de uno en uno. ' +
          'No pinta nada si no hay filtros. Es el acompañante de `FilterBar` y de `FilterPopover`.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof ActiveFilters>;

const inicial: ActiveFilter[] = [
  { id: 'location:1', label: 'Centro: Serrano' },
  { id: 'location:2', label: 'Centro: Retiro' },
  { id: 'status:draft', label: 'Estado: En borrador' },
];

export const ActiveFiltersDefault: Story = {
  name: 'ActiveFilters: por defecto',
  render: function Render() {
    const [filters, setFilters] = useState(inicial);
    return (
      <ActiveFilters
        filters={filters}
        onRemove={(id) => setFilters((f) => f.filter((x) => x.id !== id))}
        onClearAll={() => setFilters([])}
      />
    );
  },
};

/** `onSelect`: pulsar el texto de una píldora abre ese filtro para cambiarlo (como Linear); el aspa la quita. */
export const ActiveFiltersEditable: Story = {
  name: 'ActiveFilters: se pueden cambiar',
  render: function Render() {
    const [filters, setFilters] = useState<ActiveFilter[]>(inicial);
    const [last, setLast] = useState<string | null>(null);
    return (
      <div className="flex flex-col gap-2">
        <ActiveFilters
          filters={filters}
          onRemove={(id) => setFilters((f) => f.filter((x) => x.id !== id))}
          onClearAll={() => setFilters([])}
          onSelect={setLast}
          isSelectable={(id) => id !== 'status:draft'}
        />
        {last && <p className="text-xs text-muted-foreground">Aquí se abre el filtro «{filters.find((f) => f.id === last)?.label}».</p>}
      </div>
    );
  },
};
