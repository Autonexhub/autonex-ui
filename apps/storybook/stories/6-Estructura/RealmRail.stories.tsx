import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { RealmRail, SidebarInset, SidebarProvider, TooltipProvider } from '@autonexhub/react';
import { DemoOrganization, DemoUser, railEntries, type AreaId } from './AppShellFrame';

const meta: Meta<typeof RealmRail> = {
  title: 'Estructura/Sidebar',
  component: RealmRail,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
    docs: {
      story: { inline: false, height: '560px' },
      description: {
        component: `
La barra de iconos de la izquierda, hecha con las piezas del \`Sidebar\` original. De arriba abajo: la organización
(\`brand\`; sin ella, el isotipo de Autonex), las áreas (\`realms\`), los contextos de trabajo (\`contexts\`), Buscar y Rambo (\`footer\`) y el usuario
(\`account\`).

- Al pasar el ratón, o con el teclado, se despliega por encima de la página con los nombres; no la empuja.
- Con la chincheta (\`pinned\`, \`onTogglePin\`) se queda abierta y ocupa su sitio. La app recuerda la elección.
- Cada icono hace lo que diga su \`onSelect\`: la barra no sabe de rutas ni de permisos.
- En el móvil no sale: todo está en la lista de módulos.
        `,
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof RealmRail>;

function Barra({ fijada = false }: { fijada?: boolean }) {
  const [area, setArea] = useState<AreaId>('agents');
  const [pinned, setPinned] = useState(fijada);
  return (
    <TooltipProvider>
      <SidebarProvider className="h-svh bg-sidebar">
        <RealmRail
          {...railEntries(area, setArea)}
          ariaLabel="Áreas"
          brand={<DemoOrganization />}
          account={<DemoUser />}
          pinned={pinned}
          onTogglePin={() => setPinned((p) => !p)}
        />
        <SidebarInset className="m-2 ml-0 rounded-2xl shadow-sm" />
      </SidebarProvider>
    </TooltipProvider>
  );
}

export const RealmRailPlegada: Story = {
  name: 'RealmRail: plegada (pasa el ratón por encima)',
  render: () => <Barra />,
};

export const RealmRailFijada: Story = {
  name: 'RealmRail: fijada con la chincheta',
  render: () => <Barra fijada />,
};
