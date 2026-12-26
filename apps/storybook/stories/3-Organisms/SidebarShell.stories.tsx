import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { SidebarProvider, SidebarShell, TooltipProvider } from '@autonexhub/react';
import { DemoModules } from '../4-Templates/AppShellFrame';

const meta: Meta<typeof SidebarShell> = {
  title: '3-Organisms/SidebarShell',
  component: SidebarShell,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
    docs: {
      story: { inline: false, height: '680px' },
      description: {
        component: `
La lista de módulos de un área, sobre el \`Sidebar\` original. Dentro van los grupos de siempre (\`SidebarGroup\`,
\`SidebarGroupLabel\`, \`SidebarMenu\`) y, en cada uno, los módulos:

\`\`\`tsx
<SidebarShell scrollKey="agents" footer={<QuotaCard … />} header={<WorkspaceSwitcher … />} account={<UserMenu … />}>
  <SidebarBookmarksItem … />
  <SidebarGroup>
    <SidebarGroupLabel>Conversaciones</SidebarGroupLabel>
    <SidebarMenu>
      <SidebarNavItem href="…" icon={ChatsCircleIcon} label="Todas" active>
        <SidebarNavItem size="sub" href="…" icon={PhoneIcon} label="Teléfono" />
      </SidebarNavItem>
      <SidebarNavItem href="…" icon={TrayIcon} label="Casos pendientes" badge="3" bookmarkable />
    </SidebarMenu>
  </SidebarGroup>
</SidebarShell>
\`\`\`

- **\`SidebarNavItem\`** es un módulo: el de la página actual (\`active\`), con un número o una palabra a la derecha
  (\`badge\`), con apartados que se pliegan (\`children\`) y con chincheta al pasar el ratón (\`bookmarkable\`).
- Los enlaces los pinta \`renderLink\`: la app pasa el de su router.
- Al volver a montarse sigue por donde iba (\`scrollKey\`).
- Va dentro de \`AppShell\`, que la pliega. \`header\` y \`account\` solo salen en el móvil, donde no hay \`RealmRail\`.
        `,
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof SidebarShell>;

export const Modulos: Story = {
  name: 'Módulos de un área',
  render: () => {
    const [active, setActive] = useState('Todas');
    return (
      <TooltipProvider>
        <SidebarProvider className="h-svh bg-sidebar pl-2">
          <DemoModules active={active} onPick={setActive} />
        </SidebarProvider>
      </TooltipProvider>
    );
  },
};
