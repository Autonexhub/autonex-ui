import type { Meta, StoryObj } from '@storybook/react-vite';
import { SidebarProvider, UserMenu } from '@autonexhub/react';
import { DemoUser } from './AppShellFrame';
import { opened } from '../open-story';

const meta: Meta<typeof UserMenu> = {
  title: 'Estructura/Sidebar',
  component: UserMenu,
  tags: ['autodocs'],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        component: `
El usuario al pie de la barra: es el \`NavUser\` de shadcn con lo nuestro dentro (su cuenta, tema, idioma,
comentarios y cerrar sesión). Va al pie de \`AppSidebar\` (\`account\`) y se queda en su avatar. En el móvil el tema y el idioma salen en el propio menú, porque al lado no cabe otro.

Solo pinta: el tema, el idioma y la sesión los lleva la app con \`onThemeChange\`, \`onLanguageChange\` y \`onLogout\`.
        `,
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof UserMenu>;

export const UserMenuAbierto: Story = {
  name: 'UserMenu',
  ...opened('380px'),
  render: () => (
    <SidebarProvider className="min-h-0 w-52 pt-64">
      <DemoUser />
    </SidebarProvider>
  ),
};
