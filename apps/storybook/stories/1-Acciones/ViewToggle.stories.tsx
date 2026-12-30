import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ViewToggle } from '@autonexhub/react';

const meta: Meta<typeof ViewToggle> = {
  title: 'Acciones/ToggleGroup',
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

export const ViewToggleDefault: Story = {
  name: 'ViewToggle',
  render: function Default() {
    const [view, setView] = useState<'board' | 'list'>('board');
    return <ViewToggle value={view} onChange={setView} boardLabel="Vista tablero" listLabel="Vista lista" />;
  },
};
