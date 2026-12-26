import type { Meta, StoryObj } from '@storybook/react';
import { Bubble, BubbleContent, BubbleGroup, BubbleReactions, Message, MessageContent, MessageHeader } from '@autonexhub/react';

const meta: Meta<typeof Bubble> = {
  title: '2-Molecules/Bubble',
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
| Tú, al hablar con Rambo | \`default\` | \`end\` |

El nombre y el avatar los pone \`Message\`, y la zona que se desplaza, \`MessageScroller\`.`,
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof Bubble>;

export const QuienHabla: Story = {
  name: 'Quién habla',
  render: () => (
    <div className="flex w-full max-w-md flex-col gap-6">
      <Message>
        <MessageContent>
          <MessageHeader>Laura, cliente</MessageHeader>
          <Bubble variant="muted">
            <BubbleContent>Hola, quiero pedir cita para mañana por la mañana.</BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
      <Message align="end">
        <MessageContent>
          <MessageHeader>Agente</MessageHeader>
          <Bubble variant="agent" align="end">
            <BubbleContent>Mañana hay hueco a las 10:00 y a las 11:30. ¿Cuál te viene mejor?</BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
      <Message align="end">
        <MessageContent>
          <MessageHeader>Marta, recepción</MessageHeader>
          <Bubble variant="tinted" align="end">
            <BubbleContent>Hola, Laura. También te puedo hacer un hueco a las 9:00.</BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
      <Message align="end">
        <MessageContent>
          <MessageHeader>Tú, con Rambo</MessageHeader>
          <Bubble align="end">
            <BubbleContent>¿Quién puede cubrir a Marta el jueves?</BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
    </div>
  ),
};

export const ConReacciones: Story = {
  name: 'Con reacciones',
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
