import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { PRIORITY_META, PRIORITY_ORDER, PriorityIcon, PrioritySelect, type Priority } from '@autonexhub/react';
import { opened } from '../open-story';

/** El icono de cada prioridad y su selector (`PropSelect` con esos iconos). Los textos se cambian con `labels`. */
const meta: Meta = { title: '2-Molecules/Priority', tags: ['autodocs'] };
export default meta;
type Story = StoryObj;

export const Iconos: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-6">
      {PRIORITY_ORDER.map((p) => (
        <span key={p} className="flex items-center gap-2 text-sm">
          <PriorityIcon priority={p} />
          {PRIORITY_META[p].label}
        </span>
      ))}
    </div>
  ),
};

export const Selector: Story = {
  ...opened('300px'),
  render: function Selector() {
    const [value, setValue] = useState<Priority | null>('high');
    return (
      <div className="flex items-center gap-3 text-sm">
        <PrioritySelect value={value} onChange={setValue} />
        <span className="text-muted-foreground">{PRIORITY_META[value ?? 'none'].label}</span>
      </div>
    );
  },
};
