import type { Meta, StoryObj } from '@storybook/react-vite';
import { OrganizationAvatar } from '@autonexhub/react';

const meta: Meta<typeof OrganizationAvatar> = {
  title: 'Datos/Avatar',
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

export const OrganizationAvatarConLogo: Story = {
  name: 'OrganizationAvatar: con logo',
  args: { name: 'shadcn', logoUrl: 'https://github.com/shadcn.png' },
};

export const OrganizationAvatarConIniciales: Story = {
  name: 'OrganizationAvatar: sin logo',
  args: { name: 'Clínica Dental Sol' },
};
