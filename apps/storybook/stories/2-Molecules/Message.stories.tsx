import type { Meta, StoryObj } from '@storybook/react';
import {
  Avatar,
  AvatarFallback,
  Bubble,
  BubbleContent,
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageGroup,
  MessageHeader,
} from '@autonexhub/react';

const meta: Meta<typeof Message> = {
  title: '2-Molecules/Message',
  component: Message,
  tags: ['autodocs'],
  argTypes: { align: { control: 'inline-radio', options: ['start', 'end'] } },
  parameters: {
    docs: {
      description: {
        component:
          'Un mensaje de una conversación: coloca el avatar, el nombre, la burbuja y el pie. El cliente va a la izquierda y nosotros a la derecha (`align="end"`). La burbuja es Bubble y la zona con desplazamiento es MessageScroller.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof Message>;

export const Default: Story = {
  name: 'Conversación',
  render: () => (
    <div className="flex w-[28rem] flex-col gap-6">
      <Message>
        <MessageAvatar><Avatar><AvatarFallback>CL</AvatarFallback></Avatar></MessageAvatar>
        <MessageContent>
          <MessageHeader>Clara</MessageHeader>
          <Bubble variant="muted"><BubbleContent>Hola, ¿tenéis hueco esta semana para una revisión?</BubbleContent></Bubble>
        </MessageContent>
      </Message>
      <Message align="end">
        <MessageAvatar><Avatar><AvatarFallback>IA</AvatarFallback></Avatar></MessageAvatar>
        <MessageContent>
          <Bubble variant="agent"><BubbleContent>Sí, el jueves a las 10:00 o el viernes a las 17:30. ¿Cuál te viene mejor?</BubbleContent></Bubble>
          <MessageFooter>Agente IA · 10:42</MessageFooter>
        </MessageContent>
      </Message>
    </div>
  ),
};

export const SinAvatar: Story = {
  name: 'Sin avatar',
  render: () => (
    <div className="flex w-[28rem] flex-col gap-6">
      <Message><MessageContent><Bubble variant="muted"><BubbleContent>El jueves, gracias.</BubbleContent></Bubble></MessageContent></Message>
      <Message align="end"><MessageContent><Bubble variant="agent"><BubbleContent>Hecho. Te esperamos el jueves a las 10:00.</BubbleContent></Bubble></MessageContent></Message>
    </div>
  ),
};

export const VariosSeguidos: Story = {
  name: 'Varios seguidos',
  render: () => (
    <MessageGroup className="w-[28rem]">
      {['Una cosa más.', '¿Puedo ir con mi hija?', 'Tiene 12 años.'].map((t, i, a) => (
        <Message key={t}>
          <MessageAvatar className={i < a.length - 1 ? 'invisible' : undefined}>
            <Avatar><AvatarFallback>CL</AvatarFallback></Avatar>
          </MessageAvatar>
          <MessageContent><Bubble variant="muted"><BubbleContent>{t}</BubbleContent></Bubble></MessageContent>
        </Message>
      ))}
    </MessageGroup>
  ),
};
