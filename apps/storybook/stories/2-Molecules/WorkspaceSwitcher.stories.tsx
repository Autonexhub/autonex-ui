import type { Meta, StoryObj } from '@storybook/react';
import { SidebarProvider, WorkspaceSwitcher } from '@autonexhub/react';
import { DemoOrganization, ORGANIZATIONS } from '../4-Templates/AppShellFrame';
import { opened } from '../open-story';

const meta: Meta<typeof WorkspaceSwitcher> = {
  title: '2-Molecules/WorkspaceSwitcher',
  component: WorkspaceSwitcher,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { disable: true },
    docs: {
      description: {
        component:
          'La organización en la que estás, arriba de `RealmRail` (y en el móvil, arriba de la lista). Es un `PropSelect` con el botón de la barra. Quién puede cambiar (`canSwitch`) y adónde lleva (`onSelect`) lo decide la app.',
      },
    },
  },
  decorators: [
    (Story) => (
      <SidebarProvider className="min-h-0 w-52">
        <Story />
      </SidebarProvider>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof WorkspaceSwitcher>;

export const Cambiar: Story = {
  name: 'Se puede cambiar',
  ...opened('280px'),
  render: () => <DemoOrganization />,
};

export const SoloLectura: Story = {
  name: 'No se puede cambiar',
  render: () => <WorkspaceSwitcher organizations={ORGANIZATIONS} current={ORGANIZATIONS[1]} canSwitch={false} />,
};

export const Cargando: Story = {
  render: () => <WorkspaceSwitcher organizations={[]} loading />,
};
