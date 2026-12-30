import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ComponentProps } from 'react';
import { LocationMultiSelect } from "@autonexhub/react";
import { opened } from '../open-story';

const CENTROS = [
  { id: 1, name: 'Menéndez Pelayo' },
  { id: 2, name: 'Castellana' },
  { id: 3, name: 'Serrano' },
  { id: 4, name: 'Santander' },
];

function Interactivo(args: ComponentProps<typeof LocationMultiSelect>) {
  const [valor, setValor] = useState<number[]>(args.value);
  return <div className="w-80"><LocationMultiSelect {...args} value={valor} onChange={setValor} /></div>;
}

const meta: Meta<typeof LocationMultiSelect> = {
  title: 'Formularios/Combobox',
  component: LocationMultiSelect,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Selección múltiple de centros en etiquetas: centros de un contacto (ficha) y de un usuario (admin › usuarios). ' +
          'Deshabilitado se ve en solo lectura (un `user` no cambia los centros de un contacto).',
      },
    },
  },
  render: (args) => <Interactivo {...args} />,
};
export default meta;
type Story = StoryObj<typeof LocationMultiSelect>;

export const LocationMultiSelectConDos: Story = { ...opened('300px'), name: 'LocationMultiSelect: con dos', args: { locations: CENTROS, value: [3, 4] } };
export const LocationMultiSelectSoloLectura: Story = { name: 'LocationMultiSelect: solo lectura', args: { locations: CENTROS, value: [3], disabled: true } };
export const LocationMultiSelectSinCentros: Story = { name: 'LocationMultiSelect: sin centros', args: { locations: [], value: [] } };
