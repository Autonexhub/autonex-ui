import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { MagicWand } from '@phosphor-icons/react';
import { TagChip } from '@autonexhub/react';

/**
 * TagChip — etiqueta con punto de color (categoría, tipo, fase): Badge `secondary` + punto + texto truncado.
 * Con `onClick` es un botón (o el disparador de un `PropSelect`); con `onRemove` lleva aspa; sin `label` pinta
 * `emptyLabel` en contorno.
 */
const meta: Meta<typeof TagChip> = {
  title: 'Datos/Badge',
  component: TagChip,
  tags: ['autodocs'],
  args: { label: 'Facturación', color: 'var(--chart-1)' },
};
export default meta;
type Story = StoryObj<typeof TagChip>;

export const TagChipEtiquetas: Story = {
  name: 'TagChip: etiquetas',
  render: () => (
    <div className="flex max-w-md flex-wrap gap-2">
      <TagChip label="Facturación" color="var(--chart-1)" />
      <TagChip label="Citas" color="var(--chart-2)" suffix={<MagicWand className="text-ai" />} title="Puesta por la IA" />
      <TagChip label="Sin color" />
      <TagChip emptyLabel="Sin categoría" />
      <div className="w-40">
        <TagChip label="Una categoría con un nombre larguísimo" color="var(--chart-3)" />
      </div>
    </div>
  ),
};

/** Con `onClick` es un botón. */
export const TagChipQueSePulsa: Story = {
  name: 'TagChip: que se pulsa',
  render: () => (
    <div className="flex gap-2">
      <TagChip label="Facturación" color="var(--chart-1)" onClick={() => {}} />
      <TagChip label="Citas" color="var(--chart-2)" onClick={() => {}} disabled />
    </div>
  ),
};

/** Con `onRemove` lleva aspa. */
export const TagChipQueSeQuita: Story = {
  name: 'TagChip: que se quita',
  render: function Render() {
    const [tags, setTags] = useState(['Facturación', 'Citas', 'Resultados']);
    return (
      <div className="flex flex-wrap gap-2">
        {tags.map((t, i) => (
          <TagChip key={t} label={t} color={`var(--chart-${i + 1})`} onRemove={() => setTags(tags.filter((x) => x !== t))} />
        ))}
      </div>
    );
  },
};
