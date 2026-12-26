import type { Meta, StoryObj } from '@storybook/react';
import { OrganizationAvatar } from '@autonexhub/react';

const meta: Meta<typeof OrganizationAvatar> = {
  title: '2-Molecules/OrganizationAvatar',
  component: OrganizationAvatar,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'La marca de una organización: el `Avatar` original, cuadrado y con sus tamaños (`size`). Casi ninguna tiene logo, así que lo normal son las iniciales: con dos palabras o más, dos letras; con una sola, una («Fisioterapia» no es «FI»).',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof OrganizationAvatar>;

export const ConLogo: Story = {
  name: 'Con logo',
  args: { name: 'shadcn', logoUrl: 'https://github.com/shadcn.png' },
};

export const ConIniciales: Story = {
  name: 'Sin logo',
  args: { name: 'Clínica Dental Sol' },
};
