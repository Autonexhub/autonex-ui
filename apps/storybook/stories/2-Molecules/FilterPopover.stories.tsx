import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { ActiveFilters, FilterPopover, type FilterOption } from '@autonexhub/react';
import { opened } from '../open-story';

const meta: Meta<typeof FilterPopover> = {
  title: '2-Molecules/FilterPopover',
  component: FilterPopover,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Un filtro suelto: el mismo botón y la misma lista que usan `FilterBar` y `LocationFilter`. El número de elegidos tiene su hueco reservado, así que el botón no se mueve al marcar. ' +
          'Para varios filtros con búsqueda y píldoras, `FilterBar`.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof FilterPopover>;

const CENTROS: FilterOption[] = [
  { id: 'madrid', label: 'Madrid', count: 12 },
  { id: 'barcelona', label: 'Barcelona', count: 8 },
  { id: 'valencia', label: 'Valencia', count: 3 },
];
const MUCHOS: FilterOption[] = ['Serrano', 'Retiro', 'Chamberí', 'Salamanca', 'Tetuán', 'Arganzuela', 'Moncloa', 'Usera', 'Vallecas'].map(
  (label) => ({ id: label, label }),
);

function Filtro({ options, inicial = [], ...props }: { options: FilterOption[]; inicial?: string[]; multi?: boolean; showValue?: boolean; label: string }) {
  const [selected, setSelected] = useState<string[]>(inicial);
  return <FilterPopover options={options} selected={selected} onChange={setSelected} {...props} />;
}

export const Default: Story = {
  ...opened('280px'),
  name: 'Con píldoras de lo elegido',
  render: function Default() {
    const [selected, setSelected] = useState<string[]>(['madrid']);
    return (
      <div className="flex flex-col items-start gap-4">
        <FilterPopover label="Centro" options={CENTROS} selected={selected} onChange={setSelected} />
        <ActiveFilters
          filters={selected.map((id) => ({ id, label: CENTROS.find((o) => o.id === id)?.label ?? id }))}
          onRemove={(id) => setSelected(selected.filter((s) => s !== id))}
          onClearAll={() => setSelected([])}
        />
      </div>
    );
  },
};

export const ConBuscador: Story = {
  name: 'Con buscador (más de 7 opciones)',
  render: () => <Filtro label="Barrio" options={MUCHOS} />,
};

export const UnaSola: Story = {
  name: 'Una sola opción, con el valor en el botón',
  render: () => <Filtro label="Ciudad" options={CENTROS} inicial={['madrid']} multi={false} showValue />,
};
