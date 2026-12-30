import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { ConditionGroups, FieldDescription, FieldLegend, FieldSet, type ConditionField, type ConditionGroup } from '@autonexhub/react';

/**
 * Las mismas condiciones de `FilterBar`, para decidir quién entra solo en una lista o en una campaña: hay que cumplir cada
 * bloque, y dentro de un bloque basta con una condición. `describeConditions` las escribe en una frase.
 */
const meta: Meta<typeof ConditionGroups> = {
  title: 'Datos/FilterBar',
  component: ConditionGroups,
  parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof ConditionGroups>;

const fields: ConditionField[] = [
  { key: 'city', label: 'Ciudad', kind: 'text' },
  { key: 'goal', label: 'Objetivo', kind: 'select', options: [{ value: 'weight', label: 'Perder peso' }, { value: 'strength', label: 'Ganar fuerza' }] },
  { key: 'last_visit', label: 'Última visita', kind: 'date' },
  { key: 'tags', label: 'Etiquetas', kind: 'tags', values: ['Bono de 10', 'Prueba', 'VIP'] },
];

export const ConditionGroupsDefault: Story = {
  name: 'ConditionGroups: quién entra en una lista',
  render: function Render() {
    const [groups, setGroups] = useState<ConditionGroup[]>([
      { any_of: [{ field: 'city', op: 'contains', value: 'Madrid' }, { field: 'city', op: 'contains', value: 'Getafe' }] },
      { any_of: [{ field: 'last_visit', op: 'before', value: '2026-10-01' }] },
    ]);
    return (
      <FieldSet className="w-full max-w-md">
        <FieldLegend>Quién entra en la lista</FieldLegend>
        <FieldDescription>Se pone al día sola cada hora.</FieldDescription>
        <ConditionGroups fields={fields} groups={groups} onChange={setGroups} />
      </FieldSet>
    );
  },
};
