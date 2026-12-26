import type { Meta, StoryObj } from '@storybook/react';
import { Card, GateRow, ItemGroup, ItemSeparator } from '@autonexhub/react';

const meta: Meta<typeof GateRow> = {
  title: '2-Molecules/Quality/GateRow',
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

export const Puertas: StoryObj<typeof GateRow> = {
  name: 'Las puertas de una llamada',
  render: () => (
    <Card className="w-full max-w-xl py-2">
      <ItemGroup className="gap-0">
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
    </Card>
  ),
};
