import type { Meta, StoryObj } from '@storybook/react';
import {
  Avatar,
  AvatarFallback,
  Button,
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from '@autonexhub/react';

const meta: Meta<typeof HoverCard> = {
  title: '2-Molecules/HoverCard',
  component: HoverCard,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      story: { inline: false, height: '220px' },
      description: {
        component:
          'Un adelanto al pasar el ratón por un nombre o un enlace. No se abre en el móvil, así que todo lo que enseña tiene que estar también en la ficha.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof HoverCard>;

export const Contacto: Story = {
  render: () => (
    <HoverCard defaultOpen>
      <HoverCardTrigger asChild>
        <Button variant="link" className="px-0">
          Lucía Martín
        </Button>
      </HoverCardTrigger>
      <HoverCardContent align="start" className="w-72">
        <Item className="p-0">
          <ItemMedia>
            <Avatar>
              <AvatarFallback>LM</AvatarFallback>
            </Avatar>
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Lucía Martín</ItemTitle>
            <ItemDescription>+34 612 345 678</ItemDescription>
            <ItemDescription>Última conversación hace 2 días</ItemDescription>
          </ItemContent>
        </Item>
      </HoverCardContent>
    </HoverCard>
  ),
};
