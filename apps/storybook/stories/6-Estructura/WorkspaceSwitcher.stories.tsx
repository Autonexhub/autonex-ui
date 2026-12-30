import type { Meta, StoryObj } from '@storybook/react-vite';
import { SidebarProvider, WorkspaceSwitcher } from '@autonexhub/react';
import { DemoOrganization, ORGANIZATIONS } from './AppShellFrame';
import { opened } from '../open-story';

const meta: Meta<typeof WorkspaceSwitcher> = {
  title: 'Estructura/Sidebar',
  component: WorkspaceSwitcher,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { disable: true },
    docs: {
      description: {
        component:
          'El logo de la organización en la que estás, o sus iniciales, arriba de `AppSidebar`. Al pulsarlo se cambia a otra. Es un `PropSelect`. Al pie (`actions`), los espacios de trabajo del equipo. Quién puede cambiar (`canSwitch`) y adónde lleva (`onSelect`) lo decide la app.',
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

export const WorkspaceSwitcherCambiar: Story = {
  name: 'WorkspaceSwitcher: se puede cambiar',
  ...opened('400px'),
  render: () => <DemoOrganization />,
};

export const WorkspaceSwitcherSoloLectura: Story = {
  name: 'WorkspaceSwitcher: no se puede cambiar',
  render: () => <WorkspaceSwitcher organizations={ORGANIZATIONS} current={ORGANIZATIONS[1]} canSwitch={false} />,
};

export const WorkspaceSwitcherCargando: Story = {
  name: 'WorkspaceSwitcher: cargando',
  render: () => <WorkspaceSwitcher organizations={[]} loading />,
};
