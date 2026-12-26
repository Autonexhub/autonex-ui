import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { ViewToggle } from '@autonexhub/react';

const meta: Meta<typeof ViewToggle> = {
  title: '2-Molecules/ViewToggle',
  component: ViewToggle,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Tablero o lista, en las pantallas que tienen las dos vistas. Es el `ToggleGroup` original con sus dos iconos.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof ViewToggle>;

export const Default: Story = {
  name: 'Por defecto',
  render: function Default() {
    const [view, setView] = useState<'board' | 'list'>('board');
    return <ViewToggle value={view} onChange={setView} boardLabel="Vista tablero" listLabel="Vista lista" />;
  },
};
