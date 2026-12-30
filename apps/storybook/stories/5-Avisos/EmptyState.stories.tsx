import type { Meta, StoryObj } from '@storybook/react-vite';
import { ChatCircleIcon, PlusIcon } from '@phosphor-icons/react';
import { Button, EmptyState } from '@autonexhub/react';

/** El `Empty` ya montado, y lo que se usa en casi todas partes: se le da el icono, el título, la frase y su botón. */
const meta: Meta<typeof EmptyState> = {
  title: 'Avisos y ventanas/Empty',
  component: EmptyState,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  argTypes: { icon: { control: false }, action: { control: false }, className: { control: false } },
};
export default meta;
type Story = StoryObj<typeof EmptyState>;

export const EmptyStateConAccion: Story = {
  name: 'EmptyState: con acción',
  args: {
    icon: <ChatCircleIcon />,
    title: 'Aún no hay conversaciones',
    description: 'Conecta un canal y aparecerán aquí en cuanto escriba el primer cliente.',
    action: (
      <Button>
        <PlusIcon data-icon="inline-start" /> Conectar canal
      </Button>
    ),
  },
};
