import type { Meta, StoryObj } from '@storybook/react';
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
El usuario al pie de la barra: es el \`NavUser\` de shadcn con lo nuestro dentro (configuración, tema, idioma y cerrar
sesión). Va en \`RealmRail\` (\`account\`) y, en el móvil, en el pie de \`SidebarShell\`. Con la barra plegada se queda en
el avatar, y en el móvil el tema y el idioma salen en el propio menú, porque al lado no cabe otro.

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
  ...opened('340px'),
  render: () => (
    <SidebarProvider className="min-h-0 w-52 pt-56">
      <DemoUser />
    </SidebarProvider>
  ),
};
