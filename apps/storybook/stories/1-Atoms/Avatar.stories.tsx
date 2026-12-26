import type { Meta, StoryObj } from '@storybook/react';
import { Avatar, AvatarBadge, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage } from '@autonexhub/react';

/**
 * Una foto o, si no hay, las iniciales. Las personas van en círculo y las organizaciones en cuadrado (`shape="square"`),
 * para no recortar su logo. `PersonAvatar` y `OrganizationAvatar` ya sacan las iniciales del nombre.
 */
const meta: Meta<typeof Avatar> = {
  title: '1-Atoms/Avatar',
  component: Avatar,
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof Avatar>;

export const PersonaYOrganizacion: Story = {
  name: 'Persona y organización',
  render: () => (
    <div className="flex items-center gap-4">
      <Avatar>
        <AvatarImage src="https://github.com/shadcn.png" alt="shadcn" />
        <AvatarFallback>CN</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarFallback>MR</AvatarFallback>
      </Avatar>
      <Avatar shape="square">
        <AvatarFallback>GN</AvatarFallback>
      </Avatar>
    </div>
  ),
};

export const Tamanos: Story = {
  name: 'Tamaños',
  render: () => (
    <div className="flex items-center gap-4">
      {(['sm', 'default', 'lg'] as const).map((size) => (
        <Avatar key={size} size={size}>
          <AvatarFallback>MR</AvatarFallback>
        </Avatar>
      ))}
    </div>
  ),
};

/** `AvatarBadge` es el punto de estado, y `AvatarGroupCount`, cuántos más hay. */
export const ConEstadoYEnGrupo: Story = {
  name: 'Con estado y en grupo',
  render: () => (
    <div className="flex items-center gap-8">
      <Avatar>
        <AvatarFallback>MR</AvatarFallback>
        <AvatarBadge className="bg-success" aria-label="En línea" role="img" />
      </Avatar>
      <AvatarGroup>
        <Avatar>
          <AvatarFallback>A</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>L</AvatarFallback>
        </Avatar>
        <AvatarGroupCount>+3</AvatarGroupCount>
      </AvatarGroup>
    </div>
  ),
};
