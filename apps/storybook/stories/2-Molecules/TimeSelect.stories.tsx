import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Button, Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, TimeSelect } from '@autonexhub/react';

/**
 * Una hora en pasos de 5 minutos (o `step`) sobre el `Combobox` original. Se escribe en el propio campo como se dice:
 * «17» → 17:00…, «1730» o «17:3» → 17:30, «9» → 09:00…, y Enter elige la primera.
 */
const meta: Meta<typeof TimeSelect> = {
  title: '2-Molecules/TimeSelect',
  component: TimeSelect,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof TimeSelect>;

function Tramo() {
  const [from, setFrom] = useState('09:00');
  const [to, setTo] = useState('14:00');
  return (
    <div className="flex items-center gap-2">
      <div className="w-36"><TimeSelect value={from} onChange={setFrom} step={15} aria-label="Desde" /></div>
      <span className="text-sm text-muted-foreground">a</span>
      <div className="w-36"><TimeSelect value={to} onChange={setTo} step={15} min={from} aria-label="Hasta" /></div>
    </div>
  );
}

export const Franja: Story = { render: () => <Tramo /> };

export const SinHora: Story = {
  name: 'Sin hora',
  render: function SinHora() {
    const [value, setValue] = useState('');
    return <div className="w-36"><TimeSelect value={value} onChange={setValue} aria-label="Hora" /></div>;
  },
};

export const Desactivado: Story = {
  render: () => <div className="w-36"><TimeSelect value="09:00" onChange={() => {}} disabled aria-label="Hora" /></div>,
};

export const EnDialogo: Story = {
  name: 'Dentro de un diálogo',
  render: () => (
    <Dialog>
      <DialogTrigger asChild><Button variant="outline">Cambiar horario</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Horario</DialogTitle></DialogHeader>
        <Tramo />
      </DialogContent>
    </Dialog>
  ),
};
