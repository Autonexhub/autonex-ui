import type { Meta, StoryObj } from '@storybook/react-vite';
import { Skeleton } from '@autonexhub/react';

const meta: Meta<typeof Skeleton> = {
  title: 'Avisos y ventanas/Skeleton',
  component: Skeleton,
  tags: ['autodocs'],
  argTypes: {
    className: { control: 'text', description: 'Tamaño y, si no es una barra, la forma: `size-10 rounded-full`.' },
  },
  parameters: {
    docs: {
      description: {
        component:
          'El hueco que ocupará algo mientras carga. Los de tablas, listas, tarjetas y páginas enteras ya están hechos, más abajo.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Skeleton>;

export const Persona: Story = {
  name: 'Avatar y texto',
  render: () => (
    <div className="flex items-center gap-4">
      <Skeleton className="size-12 rounded-full" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-64" />
        <Skeleton className="h-4 w-52" />
      </div>
    </div>
  ),
};
