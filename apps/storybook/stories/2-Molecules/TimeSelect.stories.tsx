import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { SearchSelect, TimeSelect } from '@autonexhub/react';

/**
 * TimeSelect — a time in 5-minute steps (or `step`), searchable the way people type it: «17» → 17:00…, «1730» or
 * «17:3» → 17:30, «9» → 09:00. Never narrower than 9rem, so «09:00» always fits. Built on SearchSelect: a select
 * with search for long lists that also scrolls inside a Dialog. Text comes from `labels` (Spanish by default).
 */
const meta: Meta = { title: '2-Molecules/TimeSelect', tags: ['autodocs'], parameters: { layout: 'padded' } };
export default meta;
type Story = StoryObj;

export const Franja: Story = {
  render: function R() {
    const [from, setFrom] = useState('09:00');
    const [to, setTo] = useState('14:00');
    return (
      <div className="flex items-center gap-2">
        <div className="w-36"><TimeSelect value={from} onChange={setFrom} step={15} /></div>
        <span className="text-xs text-muted-foreground">–</span>
        <div className="w-36"><TimeSelect value={to} onChange={setTo} step={15} /></div>
      </div>
    );
  },
};

export const EnUnHuecoEstrecho: Story = {
  render: function R() {
    const [v, setV] = useState('09:00');
    return <div className="w-24"><TimeSelect value={v} onChange={setV} /></div>;
  },
};

export const SelectConBusqueda: Story = {
  render: function R() {
    const [v, setV] = useState('');
    const options = ['Pilates', 'Spinning', 'Yoga', 'Natación', 'Body pump'].map((label, i) => ({ value: String(i), label, sublabel: i % 2 ? 'Sala 2' : 'Sala 1' }));
    return <div className="w-64"><SearchSelect options={options} value={v} onChange={setV} placeholder="Actividad" searchPlaceholder="Buscar…" emptyText="Sin resultados" /></div>;
  },
};
