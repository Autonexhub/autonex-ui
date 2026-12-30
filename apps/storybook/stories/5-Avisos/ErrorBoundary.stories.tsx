import type { Meta, StoryObj } from '@storybook/react-vite';
import { ErrorBoundary } from '@autonexhub/react';

const Boom = () => {
  throw new Error('Fallo de render de ejemplo');
};

const meta: Meta<typeof ErrorBoundary> = {
  title: 'Avisos y ventanas/Empty',
  component: ErrorBoundary,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Captura errores de render y muestra una pantalla amable en vez de una página en blanco. Los textos se pasan con `labels` (por defecto en español); `fallback` permite sustituir toda la UI.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof ErrorBoundary>;

export const ErrorBoundaryDefault: Story = {
  name: 'ErrorBoundary',
  parameters: { layout: 'padded' },
  render: () => (
    <ErrorBoundary>
      <Boom />
    </ErrorBoundary>
  ),
};
