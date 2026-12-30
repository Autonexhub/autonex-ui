import type { Meta, StoryObj } from '@storybook/react-vite';
import { Bubble, BubbleContent, BubbleGroup, BubbleReactions } from '@autonexhub/react';

const meta: Meta<typeof Bubble> = {
  title: 'Mensajes y Rambo/Message',
  component: Bubble,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: `El globo de un mensaje. El color dice quién habla, siempre con su nombre al lado:

| Quién | \`variant\` | \`align\` |
| --- | --- | --- |
| Cliente | \`muted\` | \`start\` |
| Agente de IA | \`agent\` | \`end\` |
| Persona del equipo | \`tinted\` | \`end\` |
| Una nota del equipo, que el cliente no ve | \`note\` | \`end\` |
| Tú, al hablar con Rambo | \`default\` | \`end\` |

La que se está oyendo en el audio de la llamada va marcada, con \`active\` en \`BubbleContent\`. El nombre y el avatar
los pone \`Message\`, y la zona que se desplaza, \`MessageScroller\`.`,
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof Bubble>;

export const BubbleConReacciones: Story = {
  name: 'Bubble',
  render: () => (
    <BubbleGroup className="w-full max-w-md gap-8">
      <Bubble variant="muted">
        <BubbleContent>¿Me confirmáis la cita del jueves a las 10:30?</BubbleContent>
        <BubbleReactions role="img" aria-label="Reacciones: dos pulgares arriba">
          <span>👍</span>
          <span>2</span>
        </BubbleReactions>
      </Bubble>
      <Bubble variant="agent" align="end">
        <BubbleContent>Confirmada: jueves 12 a las 10:30 en el centro de Serrano.</BubbleContent>
        <BubbleReactions role="img" aria-label="Reacciones: un corazón">
          <span>❤️</span>
        </BubbleReactions>
      </Bubble>
    </BubbleGroup>
  ),
};
