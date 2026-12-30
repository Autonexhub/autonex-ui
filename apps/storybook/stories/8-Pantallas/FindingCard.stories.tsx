import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button, FindingCard } from '@autonexhub/react';

const meta: Meta<typeof FindingCard> = {
  title: 'Pantallas de Marta/FindingCard',
  component: FindingCard,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Algo que revisar en una llamada: qué ha pasado, lo grave que es y la cita que lo prueba. El botón con la hora lleva a ese momento (`onGoTo`) y al pie van los datos y la revisión (`actions`). Sobre `Card` y `Badge`.',
      },
    },
  },
  args: {
    patternCode: 'A13',
    patternLabel: 'Repite la misma consulta',
    description: 'La misma herramienta con los mismos datos tres veces seguidas.',
    severity: 'high',
    dimension: 've',
    quote: 'Un momento, lo vuelvo a comprobar.',
    reason: 'Tercer intento idéntico de reservar.',
    tOffsetS: 41.5,
    confidence: 0.82,
    penalty: -18,
    onGoTo: () => {},
  },
  decorators: [(S) => <div className="w-full max-w-xl"><S /></div>],
};
export default meta;
type Story = StoryObj<typeof FindingCard>;

export const SinRevisar: Story = {
  name: 'Sin revisar',
  args: {
    actions: (
      <>
        <Button size="sm" variant="outline">Rechazar</Button>
        <Button size="sm">Confirmar</Button>
      </>
    ),
  },
};

export const Revisado: Story = {
  args: { verdict: 'confirmed', actions: <Button size="sm" variant="ghost">Deshacer</Button> },
};
