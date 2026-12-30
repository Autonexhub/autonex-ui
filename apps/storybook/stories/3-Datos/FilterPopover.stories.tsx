import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { MapPin } from '@phosphor-icons/react';
import { FilterPopover, LOCATION_FILTER_NONE, parseLocationFilter, sanitizeLocationFilter, type FilterOption } from '@autonexhub/react';
import { opened } from '../open-story';

const meta: Meta<typeof FilterPopover> = {
  title: 'Datos/FilterBar',
  component: FilterPopover,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Un filtro suelto: el mismo botón y la misma lista que usa `FilterBar`. El número de elegidos tiene su hueco reservado, así que el botón no se mueve al marcar. ' +
          'Para varios filtros con búsqueda y píldoras, `FilterBar`.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof FilterPopover>;

const CIUDADES: FilterOption[] = [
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

export const FilterPopoverDefault: Story = {
  ...opened('280px'),
  name: 'FilterPopover: varias a la vez',
  render: () => <Filtro label="Ciudad" options={CIUDADES} inicial={['madrid']} />,
};

export const FilterPopoverConBuscador: Story = {
  name: 'FilterPopover: con buscador (más de 7 opciones)',
  render: () => <Filtro label="Barrio" options={MUCHOS} />,
};

export const FilterPopoverUnaSola: Story = {
  name: 'FilterPopover: una sola opción, con el valor en el botón',
  render: () => <Filtro label="Ciudad" options={CIUDADES} inicial={['madrid']} multi={false} showValue />,
};

const CENTROS = [
  { id: 1, name: 'Serrano' },
  { id: 2, name: 'Santander' },
  { id: 3, name: 'Retiro' },
  { id: 4, name: 'Chamberí' },
];

/**
 * El filtro de centro de Métricas, Conversaciones y Contactos. Con `showValue` el botón nombra lo elegido, dos como
 * mucho, y `hint` avisa a quien solo ve los suyos. `parseLocationFilter` y `sanitizeLocationFilter` pasan de lo elegido
 * a lo que va en `?location_id=`.
 */
export const FilterPopoverCentros: Story = {
  ...opened('380px'),
  name: 'FilterPopover: de centros',
  render: function Render() {
    const [value, setValue] = useState('1,2,4');
    return (
      <FilterPopover
        label="Centro"
        icon={<MapPin />}
        showValue
        options={[...CENTROS.map((c) => ({ id: String(c.id), label: c.name })), { id: LOCATION_FILTER_NONE, label: 'Sin centro', empty: true }]}
        selected={parseLocationFilter(value)}
        onChange={(ids) => setValue(sanitizeLocationFilter(ids.join(','), CENTROS))}
        hint="Sin marcar nada ves tus centros y lo que no tiene centro."
        clearLabel="Ver todos los míos"
      />
    );
  },
};
