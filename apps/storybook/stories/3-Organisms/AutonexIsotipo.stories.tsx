import type { Meta, StoryObj } from '@storybook/react';
import { AutonexIsotipo } from '@autonexhub/react';

const meta: Meta<typeof AutonexIsotipo> = {
  title: '3-Organisms/AutonexIsotipo',
  component: AutonexIsotipo,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'El isotipo de Autonex en plano. Toma el tamaño de sus clases (`size-8`) y el color del texto. Sale en `RealmRail` cuando no hay organización.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof AutonexIsotipo>;

export const Isotipo: Story = {
  render: () => <AutonexIsotipo className="size-16 text-foreground" />,
};
