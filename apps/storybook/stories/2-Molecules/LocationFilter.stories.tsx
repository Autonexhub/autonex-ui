import type { Meta, StoryObj } from '@storybook/react';
import { useState, type ComponentProps } from 'react';
import { LocationFilter, LocationFilterSection } from "@autonexhub/react";
import { opened } from '../open-story';

const CENTROS = [
  { id: 1, name: 'Menéndez Pelayo' },
  { id: 2, name: 'Castellana' },
  { id: 3, name: 'Serrano' },
  { id: 4, name: 'Santander' },
];

function Interactivo(args: ComponentProps<typeof LocationFilter>) {
  const [valor, setValor] = useState(args.value);
  return <LocationFilter {...args} value={valor} onChange={setValor} />;
}

const meta: Meta<typeof LocationFilter> = {
  title: '2-Molecules/LocationFilter',
  component: LocationFilter,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Filtro por centro de métricas, conversaciones y contactos: el botón y la lista de los demás filtros, con "Sin centro". El botón resume lo elegido ("Centro: Serrano, Santander"); sin nada marcado, todo lo permitido. ' +
          'El valor es lo que va en `?location_id=` (`all` o `3,7,none`). Si la organización tiene `location_label` (Sedes, Clubs…) se usa como nombre. ' +
          'Un `user` solo ve sus centros. Sin centros activos no se pinta. `useLocationFilter` guarda el valor en `sessionStorage` por organización.',
      },
    },
  },
  render: (args) => <Interactivo {...args} />,
};
export default meta;
type Story = StoryObj<typeof LocationFilter>;

export const Centros: Story = { ...opened('320px'), args: { locations: CENTROS, value: '3,4' } };

/** Con más de dos, el botón nombra dos y cuenta el resto. */
export const MasDeDos: Story = { name: 'Más de dos', args: { locations: CENTROS, value: '1,2,3,none' } };

/** Solo la lista, sin el botón, para meterla dentro de otro recuadro. */
export const SeccionSuelta: Story = {
  name: 'La lista suelta',
  render: () => {
    const [valor, setValor] = useState('1,3');
    return (
      <div className="w-64 rounded-4xl ring-1 ring-foreground/10">
        <LocationFilterSection locations={CENTROS} value={valor} onChange={setValor} />
      </div>
    );
  },
};
