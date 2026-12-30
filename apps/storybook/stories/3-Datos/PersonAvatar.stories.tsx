import type { Meta, StoryObj } from '@storybook/react-vite';
import { PersonAvatar } from '@autonexhub/react';

const meta: Meta<typeof PersonAvatar> = {
  title: 'Datos/Avatar',
  component: PersonAvatar,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'Quién lleva algo, en pequeño: en una fila, una tarjeta o un menú. Es el `Avatar` original en su tamaño `sm`. Al pasar el ratón dice el nombre. Para uno más grande, `Avatar`; para una organización, `OrganizationAvatar`.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof PersonAvatar>;

export const PersonAvatarConFoto: Story = {
  name: 'PersonAvatar: con foto',
  args: { person: { name: 'Marta Ruiz', avatarUrl: 'https://github.com/shadcn.png' } },
};

export const PersonAvatarConIniciales: Story = {
  name: 'PersonAvatar: sin foto, o si no carga',
  args: { person: { name: 'Ana López' } },
};

export const PersonAvatarSinAsignar: Story = {
  name: 'PersonAvatar: sin asignar',
  args: { person: null },
};
