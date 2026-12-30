import type { Meta, StoryObj } from '@storybook/react-vite';
import { AppSidebar } from '@autonexhub/react';
import { AppShellFrame } from './AppShellFrame';

const meta: Meta<typeof AppSidebar> = {
  title: 'Estructura/Sidebar',
  component: AppSidebar,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
    docs: {
      story: { inline: false, height: '760px' },
      description: {
        component: `
Las dos barras de la app, como el bloque \`sidebar-09\` de shadcn. La primera elige la sección y la segunda enseña sus
páginas, con las piezas de siempre (\`SidebarGroup\`, \`SidebarGroupLabel\`, \`SidebarMenu\`):

\`\`\`tsx
const tecnicos = {
  id: 'tecnicos', label: 'Técnicos', icon: IdentificationCardIcon, active: true, onSelect: …,
  pages: (
    <SidebarGroup>
      <SidebarGroupLabel className="gap-2"><CalendarCheckIcon />Día a día</SidebarGroupLabel>
      <SidebarMenu>
        <SidebarNavItem href="…" label="Planificación" active bookmarkable />
      </SidebarMenu>
    </SidebarGroup>
  ),
};

<AppSidebar workspace={<WorkspaceSwitcher … />} sections={[base, [tecnicos]]} footerSections={[ajustes]} account={<UserMenu … />} />
\`\`\`

- **La primera barra** empieza por el logo del cliente, que es el selector de organización. Cada sección lleva siempre su nombre, en
  una palabra corta. Primero, lo común a todos; bajo la línea, las soluciones de
  cada cliente; al pie, Ajustes y el usuario.
- **La segunda** sale con tres páginas o más. Con menos no hay: la página lleva \`Tabs\` si las necesita.
- **Fijada**, la página le hace sitio. **Suelta**, sale encima al pasar por la sección y se va al salir. Se fija al pulsar una
  sección, con su botón o con Ctrl+B (⌘B en Mac). La app guarda cómo la deja cada uno (\`open\` de \`AppShell\`).
- **Con el teclado**, la lista sale al llegar a su sección. La flecha derecha entra en ella y Escape vuelve a la sección.
- **Los iconos** van en el grupo y sus páginas no llevan. Sin grupos, cada página lleva el suyo.
- En el móvil salen las dos en un panel.
- Al volver a montarse, la lista sigue por donde iba. Los enlaces los pinta \`renderLink\`.
        `,
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof AppSidebar>;

export const AppSidebarConGrupos: Story = {
  name: 'AppSidebar: con grupos',
  render: () => <AppShellFrame page="Planificación" />,
};

export const AppSidebarSinGrupos: Story = {
  name: 'AppSidebar: sin grupos',
  render: () => <AppShellFrame page="Contactos" />,
};
