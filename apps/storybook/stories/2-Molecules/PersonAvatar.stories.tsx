import type { Meta, StoryObj } from '@storybook/react';
import { PersonAvatar } from '@autonexhub/react';

const meta: Meta<typeof PersonAvatar> = {
  title: '2-Molecules/PersonAvatar',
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

export const ConFoto: Story = {
  name: 'Con foto',
  args: { person: { name: 'Marta Ruiz', avatarUrl: 'https://github.com/shadcn.png' } },
};

export const ConIniciales: Story = {
  name: 'Sin foto, o si no carga',
  args: { person: { name: 'Ana López' } },
};

export const SinAsignar: Story = {
  name: 'Sin asignar',
  args: { person: null },
};
