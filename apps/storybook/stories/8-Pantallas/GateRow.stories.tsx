import type { Meta, StoryObj } from '@storybook/react-vite';
import { GateRow, ItemGroup, ItemSeparator } from '@autonexhub/react';

const meta: Meta<typeof GateRow> = {
  title: 'Pantallas de Marta/FindingCard',
  component: GateRow,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Una puerta de calidad: qué mide, si está abierta y las citas que lo prueban. El botón con la hora lleva a ese momento de la llamada (`onSeek`). Sobre `Item` y `Badge`.',
      },
    },
  },
};
export default meta;

const onSeek = () => {};

export const GateRowPuertas: StoryObj<typeof GateRow> = {
  name: 'GateRow',
  render: () => (
    <ItemGroup className="max-w-xl gap-0">
      <GateRow
        label="Resolución probada"
        description="El cliente confirma que se resolvió."
        state
        evidence={[{ quote: 'Perfecto, ya tengo la reserva del jueves.', reason: 'El cliente confirma la reserva.', tOffsetS: 74 }]}
        onSeek={onSeek}
      />
      <ItemSeparator className="my-0" />
      <GateRow
        label="Sin persona"
        description="Se resolvió sin pasar a nadie del equipo."
        state={false}
        evidence={[{ quote: 'Le paso con recepción.', turnIndex: 12 }]}
        onSeek={onSeek}
      />
      <ItemSeparator className="my-0" />
      <GateRow label="Sin recontacto" description="Nadie vuelve a llamar por lo mismo en 7 días." state={null} lowConfidence />
    </ItemGroup>
  ),
};
